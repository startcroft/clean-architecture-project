import { OrderId } from '../value-objects/order-items.ts';
import { Money } from '../value-objects/money.ts';

export interface DomainEvent {
  readonly occurredOn: Date;
}

export class OrderCreated implements DomainEvent {
  constructor(
    public readonly orderId: OrderId,
    public readonly occurredOn: Date = new Date()
  ) {}
}

export class OrderItemAdded implements DomainEvent {
  constructor(
    public readonly orderId: OrderId,
    public readonly productId: string,
    public readonly quantity: number,
    public readonly unitPrice: Money,
    public readonly occurredOn: Date = new Date()
  ) {}
}

export class OrderTotalCalculated implements DomainEvent {
  constructor(
    public readonly orderId: OrderId,
    public readonly total: Money,
    public readonly occurredOn: Date = new Date()
  ) {}
}