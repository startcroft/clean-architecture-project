import { describe, it, expect, beforeEach } from 'vitest';
import { AddItemToOrderUseCase } from '@application/use-cases/AddItemToOrderUseCase.ts';
import { CreateOrderUseCase } from '@application/use-cases/CreateOrderUseCase.ts';
import { InMemoryOrderRepository } from '@infraestructure/persistence/InMemoryOrderRepository.ts';
import { StaticPricingService } from '@infraestructure/adapters/StaticPricingService.ts';
import { Result, ok } from '@shared/result.ts';
import { AppError } from '@application/dto/errors.ts';
import { OrderId } from '@domain/value-objects/order-items.ts';

describe('Add Item To Order (Acceptance)', () => {
  // System Under Test
  let addItemToOrder: AddItemToOrderUseCase;
  let createOrder: CreateOrderUseCase;
  
  // Dependencies
  let orderRepository: InMemoryOrderRepository;
  let pricingService: StaticPricingService;
  
  beforeEach(() => {
    // Arrange: Setup clean dependencies
    orderRepository = new InMemoryOrderRepository();
    pricingService = new StaticPricingService();
    
    // Configure some test prices
    pricingService.setPrice('LAPTOP-003', 1999.98, 'EUR');
    pricingService.setPrice('PHONE-001', 599.99, 'EUR');
    
    // Setup event bus stub
    const eventBusStub = {
      publish: async () => ok(undefined) as Result<void, AppError>
    };
    
    // Setup clock stub
    const clockStub = {
      now: () => new Date('2025-10-31T10:00:00Z')
    };
    
    // Initialize use cases
    createOrder = new CreateOrderUseCase(
      orderRepository,
      eventBusStub,
      clockStub
    );
    
    addItemToOrder = new AddItemToOrderUseCase(
      orderRepository,
      pricingService,
      eventBusStub
    );
  });

  it('should add item to existing order successfully', async () => {
    // Arrange: Create an order first
    const createResult = await createOrder.execute({
      orderId: 'ORD-002',
      customerId: 'CUST-001'
    });
    
    expect(createResult.ok).toBe(true);

    // Act: Add an item to the order
    const result = await addItemToOrder.execute({
      orderId: 'ORD-002',
      productId: 'LAPTOP-003',
      quantity: 2
    });

    // Assert
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toEqual({
        orderId: 'ORD-002',
        itemCount: 1,
        orderTotal: {
          amount: 3999.96, // 1999.98 * 2
          currency: 'EUR'
        }
      });
    }

    // Verify order was persisted
    const orderIdResult = OrderId.create('ORD-001');
    expect(orderIdResult.ok).toBe(true);
    if (orderIdResult.ok) {
      const persistedOrder = await orderRepository.findById(orderIdResult.value);
      expect(persistedOrder.ok).toBe(true);
      if (persistedOrder.ok && persistedOrder.value) {
        expect(persistedOrder.value.getItems()).toHaveLength(1);
      }
    }
  });

  it('should fail when order does not exist', async () => {
    // Act: Try to add item to non-existent order
    const result = await addItemToOrder.execute({
      orderId: 'INVALID-ORDER',
      productId: 'LAPTOP-001',
      quantity: 1
    });

    // Assert
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.type).toBe('NOT_FOUND');
      expect(result.error.message).toContain('not found');
    }
  });

  it('should fail with invalid quantity', async () => {
    // Arrange: Create an order first
    await createOrder.execute({
      orderId: 'ORD-001',
      customerId: 'CUST-001'
    });

    // Act: Try to add item with invalid quantity
    const result = await addItemToOrder.execute({
      orderId: 'ORD-001',
      productId: 'LAPTOP-001',
      quantity: 0 // Invalid quantity
    });

    // Assert
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.type).toBe('VALIDATION');
      expect(result.error.message).toContain('Quantity');
    }
  });
});