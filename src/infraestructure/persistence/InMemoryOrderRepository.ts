import { Result, ok, fail } from '../../shared/result.ts';
import { OrderRepository } from '../../application/ports/ports.ts';
import { Order } from '../../domain/entities/order.ts';
import { OrderId } from '../../domain/value-objects/order-items.ts';
import { InfraError, AppError } from '../../application/dto/errors.ts';

export class InMemoryOrderRepository implements OrderRepository {
  private readonly store: Map<string, Order> = new Map();

  async save(order: Order): Promise<Result<void, AppError>> {
    try {
      this.store.set(order.getId().toString(), order);
      return ok(undefined);
    } catch (err: any) {
      return fail(new InfraError('Failed to save order in memory', err));
    }
  }

  async findById(id: OrderId): Promise<Result<Order | null, AppError>> {
    try {
      const key = id.toString();
      const order = this.store.get(key) ?? null;
      return ok(order);
    } catch (err: any) {
      return fail(new InfraError('Failed to find order in memory', err));
    }
  }

  async exists(id: OrderId): Promise<Result<boolean, AppError>> {
    try {
      const key = id.toString();
      return ok(this.store.has(key));
    } catch (err: any) {
      return fail(new InfraError('Failed to check order existence in memory', err));
    }
  }
}
