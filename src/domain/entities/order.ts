import { Result, ok, fail } from '../../shared/result.ts';
import { Money } from '../value-objects/money.ts';
import { OrderId, ProductId, OrderItem } from '../value-objects/order-items.ts';
import { OrderCreated, OrderItemAdded, OrderTotalCalculated } from '../events/order-events.ts';

export class Order {
  private items: OrderItem[] = [];
  private events: any[] = [];

  private constructor(private readonly id: OrderId) {
    this.events.push(new OrderCreated(id));
  }

  public static create(id: OrderId): Result<Order, Error> {
    return ok(new Order(id));
  }

  public addItem(
    productId: ProductId,
    quantity: number,
    unitPrice: Money
  ): Result<void, Error> {
    const itemResult = OrderItem.create(productId, quantity, unitPrice);
    
    if (!itemResult.ok) {
      return fail(itemResult.error);
    }

    this.items.push(itemResult.value);
    this.events.push(
      new OrderItemAdded(
        this.id,
        productId.toString(),
        quantity,
        unitPrice
      )
    );

    return ok(undefined);
  }

  public calculateTotal(): Result<Money, Error> {
    if (this.items.length === 0) {
      return fail(new Error('Cannot calculate total for empty order'));
    }

    let total: Result<Money, Error> = this.items[0]!.subtotal();
    
    for (let i = 1; i < this.items.length; i++) {
      if (!total.ok) return total;
      
      const subtotalResult = this.items[i]!.subtotal();
      if (!subtotalResult.ok) return subtotalResult;
      
      total = total.value.add(subtotalResult.value);
    }

    if (total.ok) {
      this.events.push(new OrderTotalCalculated(this.id, total.value));
    }

    return total;
  }

  public getItems(): ReadonlyArray<OrderItem> {
    return Object.freeze([...this.items]);
  }

  public getId(): OrderId {
    return this.id;
  }

  public getDomainEvents(): ReadonlyArray<any> {
    return Object.freeze([...this.events]);
  }

  public clearEvents(): void {
    this.events = [];
  }
}