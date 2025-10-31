import { Result, ok, fail } from '../../shared/result.ts';
import { OrderId } from '../../domain/value-objects/order-items.ts';
import { Order } from '../../domain/entities/order.ts';
import { OrderRepository, EventBus, Clock } from '../ports/ports.ts';
import { CreateOrderDTO, CreateOrderResponseDTO } from '../dto/order-dto.ts';
import { ValidationError, ConflictError, AppError } from '../dto/errors.ts';

export class CreateOrderUseCase {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly eventBus: EventBus,
    private readonly clock: Clock
  ) {}

  async execute(dto: CreateOrderDTO): Promise<Result<CreateOrderResponseDTO, AppError>> {
    // Validar el input
    const orderIdResult = OrderId.create(dto.orderId);
    if (!orderIdResult.ok) {
      return fail(new ValidationError('Invalid order ID format'));
    }

    // Verificar que no exista
    const existsResult = await this.orderRepository.exists(orderIdResult.value);
    if (!existsResult.ok) return fail(existsResult.error);
    if (existsResult.value) {
      return fail(new ConflictError(`Order ${dto.orderId} already exists`));
    }

    // Crear la orden
    const orderResult = Order.create(orderIdResult.value);
    if (!orderResult.ok) return fail(new ValidationError(orderResult.error.message));

    // Persistir
    const saveResult = await this.orderRepository.save(orderResult.value);
    if (!saveResult.ok) return fail(saveResult.error);

    // Publicar eventos
    const events = orderResult.value.getDomainEvents();
    const publishResult = await this.eventBus.publish(events);
    if (!publishResult.ok) return fail(publishResult.error);

    // Limpiar eventos y retornar
    orderResult.value.clearEvents();
    return ok({ orderId: dto.orderId });
  }
}