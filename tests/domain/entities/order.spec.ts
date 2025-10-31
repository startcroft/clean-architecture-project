import { describe, it, expect } from 'vitest';
import { Order } from '@domain/entities/order.ts';
import { OrderId, ProductId } from '@domain/value-objects/order-items.ts';
import { Money } from '@domain/value-objects/money.ts';

describe('Order Entity', () => {
  describe('creation', () => {
    it('should create a new order with valid ID', () => {
      const orderIdResult = OrderId.create('ORD-001');
      expect(orderIdResult.ok).toBe(true);
      
      if (orderIdResult.ok) {
        const orderResult = Order.create(orderIdResult.value);
        
        expect(orderResult.ok).toBe(true);
        if (orderResult.ok) {
          expect(orderResult.value.getId().toString()).toBe('ORD-001');
          expect(orderResult.value.getItems()).toHaveLength(0);
        }
      }
    });

    it('should create order with creation event', () => {
      const orderIdResult = OrderId.create('ORD-001');
      expect(orderIdResult.ok).toBe(true);
      
      if (orderIdResult.ok) {
        const orderResult = Order.create(orderIdResult.value);
        expect(orderResult.ok).toBe(true);
        
        if (orderResult.ok) {
          const events = orderResult.value.getDomainEvents();
          expect(events).toHaveLength(1);
          expect(events[0].constructor.name).toBe('OrderCreated');
        }
      }
    });
  });

  describe('adding items', () => {
    it('should add valid item to order', async () => {
      const orderResult = await createTestOrder();
      expect(orderResult.ok).toBe(true);
      
      if (orderResult.ok) {
        const order = orderResult.value;
        const { productId, price } = await createTestProduct();
        
        const addResult = order.addItem(productId, 2, price);
        expect(addResult.ok).toBe(true);
        
        const items = order.getItems();
        expect(items).toHaveLength(1);
        expect(items[0]!.product.toString()).toBe('PROD-001');
        expect(items[0]!.amount).toBe(2);
      }
    });

    it('should fail adding item with invalid quantity', async () => {
      const orderResult = await createTestOrder();
      expect(orderResult.ok).toBe(true);
      
      if (orderResult.ok) {
        const order = orderResult.value;
        const { productId, price } = await createTestProduct();
        
        const addResult = order.addItem(productId, 0, price);
        expect(addResult.ok).toBe(false);
        if (!addResult.ok) {
          expect(addResult.error.message).toContain('greater than 0');
        }
      }
    });

    it('should emit item added event', async () => {
      const orderResult = await createTestOrder();
      expect(orderResult.ok).toBe(true);
      
      if (orderResult.ok) {
        const order = orderResult.value;
        const { productId, price } = await createTestProduct();
        
        const addResult = order.addItem(productId, 2, price);
        expect(addResult.ok).toBe(true);
        
        const events = order.getDomainEvents();
        expect(events).toHaveLength(2); // Created + ItemAdded
        expect(events[1].constructor.name).toBe('OrderItemAdded');
      }
    });
  });

  describe('calculate total', () => {
    it('should calculate total for single item', async () => {
      const orderResult = await createTestOrder();
      expect(orderResult.ok).toBe(true);
      
      if (orderResult.ok) {
        const order = orderResult.value;
        const { productId, price } = await createTestProduct();
        
        await order.addItem(productId, 2, price);
        const totalResult = order.calculateTotal();
        
        expect(totalResult.ok).toBe(true);
        if (totalResult.ok) {
          expect(totalResult.value.value).toBe(199.98); // 99.99 * 2
          expect(totalResult.value.currencyCode).toBe('EUR');
        }
      }
    });

    it('should fail calculating total for empty order', async () => {
      const orderResult = await createTestOrder();
      expect(orderResult.ok).toBe(true);
      
      if (orderResult.ok) {
        const totalResult = orderResult.value.calculateTotal();
        
        expect(totalResult.ok).toBe(false);
        if (!totalResult.ok) {
          expect(totalResult.error.message).toContain('empty order');
        }
      }
    });

    it('should emit total calculated event', async () => {
      const orderResult = await createTestOrder();
      expect(orderResult.ok).toBe(true);
      
      if (orderResult.ok) {
        const order = orderResult.value;
        const { productId, price } = await createTestProduct();
        
        await order.addItem(productId, 2, price);
        const totalResult = order.calculateTotal();
        expect(totalResult.ok).toBe(true);
        
        const events = order.getDomainEvents();
        expect(events.length).toBeGreaterThan(2);
        expect(events[events.length - 1].constructor.name).toBe('OrderTotalCalculated');
      }
    });
  });
});

// Helper functions
async function createTestOrder() {
  const orderIdResult = OrderId.create('ORD-001');
  if (!orderIdResult.ok) throw orderIdResult.error;
  return Order.create(orderIdResult.value);
}

async function createTestProduct() {
  const productIdResult = ProductId.create('PROD-001');
  const priceResult = Money.create(99.99, 'EUR');
  
  if (!productIdResult.ok || !priceResult.ok) {
    throw new Error('Failed to create test product');
  }
  
  return {
    productId: productIdResult.value,
    price: priceResult.value
  };
}