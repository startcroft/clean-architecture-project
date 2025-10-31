import { Result, ok, fail } from '../../shared/result.ts';
import { Money } from './money.ts'

export class OrderId {
  private constructor(private readonly value: string) {
    Object.freeze(this);
  }

  public static create(id: string): Result<OrderId, Error> {
    if (!id || id.trim().length === 0) {
      return fail(new Error('Order ID cannot be empty'));
    }
    return ok(new OrderId(id.trim()));
  }

  toString(): string {
    return this.value;
  }

  equals(other: OrderId): boolean {
    return this.value === other.value;
  }
}

export class ProductId {
  private constructor(private readonly value: string) {
    Object.freeze(this);
  }

  public static create(id: string): Result<ProductId, Error> {
    if (!id || id.trim().length === 0) {
      return fail(new Error('Product ID cannot be empty'));
    }
    return ok(new ProductId(id.trim()));
  }

  toString(): string {
    return this.value;
  }

  equals(other: ProductId): boolean {
    return this.value === other.value;
  }
}

export class OrderItem {
  private constructor(
    private readonly productId: ProductId,
    private readonly quantity: number,
    private readonly unitPrice: Money
  ) {
    Object.freeze(this);
  }

  public static create(
    productId: ProductId,
    quantity: number,
    unitPrice: Money
  ): Result<OrderItem, Error> {
    if (quantity <= 0) {
      return fail(new Error('Quantity must be greater than 0'));
    }

    return ok(new OrderItem(productId, quantity, unitPrice));
  }

  public subtotal(): Result<Money, Error> {
    return this.unitPrice.multiply(this.quantity);
  }

  get product(): ProductId {
    return this.productId;
  }

  get amount(): number {
    return this.quantity;
  }

  get price(): Money {
    return this.unitPrice;
  }
}