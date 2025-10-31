import { Result, ok, fail } from '../../shared/result.ts';

export class Money {
  private constructor(
    private readonly amount: number,
    private readonly currency: string
  ) {
    Object.freeze(this);
  }

  public static create(amount: number, currency: string): Result<Money, Error> {
    if (amount < 0) {
      return fail(new Error('Money amount cannot be negative'));
    }

    if (!currency || currency.length !== 3) {
      return fail(new Error('Currency must be a valid 3-letter ISO code'));
    }

    return ok(new Money(amount, currency));
  }

  public add(other: Money): Result<Money, Error> {
    if (this.currency !== other.currency) {
      return fail(new Error('Cannot add money with different currencies'));
    }
    return Money.create(this.amount + other.amount, this.currency);
  }

  public multiply(multiplier: number): Result<Money, Error> {
    return Money.create(this.amount * multiplier, this.currency);
  }

  public equals(other: Money): boolean {
    return this.amount === other.amount && this.currency === other.currency;
  }

  get value(): number {
    return this.amount;
  }

  get currencyCode(): string {
    return this.currency;
  }
}