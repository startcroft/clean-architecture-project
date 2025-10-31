import { Result, ok, fail } from '../../shared/result.ts';
import { OrderId, ProductId } from '../../domain/value-objects/order-items.ts';
import { Money } from '../../domain/value-objects/money.ts';
import { OrderRepository, PricingService, EventBus } from '../ports/ports.ts';
import { AddItemToOrderDTO, AddItemToOrderResponseDTO } from '../dto/order-dto.ts';
import { ValidationError, NotFoundError, AppError } from '../dto/errors.ts';

export class AddItemToOrderUseCase {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly pricingService: PricingService,
    private readonly eventBus: EventBus
  ) {}

  async execute(dto: AddItemToOrderDTO): Promise<Result<AddItemToOrderResponseDTO, AppError>> {
    // Validar IDs
    const orderIdResult = OrderId.create(dto.orderId);
    const productIdResult = ProductId.create(dto.productId);
    
    if (!orderIdResult.ok) {
      return fail(new ValidationError('Invalid order ID format'));
    }
    if (!productIdResult.ok) {
      return fail(new ValidationError('Invalid product ID format'));
    }

    // Buscar la orden
    const orderResult = await this.orderRepository.findById(orderIdResult.value);
    if (!orderResult.ok) return fail(orderResult.error);
    if (!orderResult.value) {
      return fail(new NotFoundError(`Order ${dto.orderId} not found`));
    }

    // Obtener precio del producto
    const priceResult = await this.pricingService.calculatePrice(
      dto.productId,
      dto.quantity
    );
    if (!priceResult.ok) return fail(priceResult.error);

    // Crear Money value object
    const moneyResult = Money.create(
      priceResult.value.price,
      priceResult.value.currency
    );
    if (!moneyResult.ok) {
      return fail(new ValidationError('Invalid price from pricing service'));
    }

    // Añadir item a la orden
    const order = orderResult.value;
    const addItemResult = order.addItem(
      productIdResult.value,
      dto.quantity,
      moneyResult.value
    );
    if (!addItemResult.ok) return fail(new ValidationError(addItemResult.error.message));

    // Calcular nuevo total
    const totalResult = order.calculateTotal();
    if (!totalResult.ok) return fail(new ValidationError(totalResult.error.message));

    // Persistir cambios
    const saveResult = await this.orderRepository.save(order);
    if (!saveResult.ok) return fail(saveResult.error);

    // Publicar eventos
    const events = order.getDomainEvents();
    const publishResult = await this.eventBus.publish(events);
    if (!publishResult.ok) return fail(publishResult.error);

    // Limpiar eventos y retornar
    order.clearEvents();
    return ok({
      orderId: dto.orderId,
      itemCount: order.getItems().length,
      orderTotal: {
        amount: totalResult.value.value,
        currency: totalResult.value.currencyCode
      }
    });
  }
}