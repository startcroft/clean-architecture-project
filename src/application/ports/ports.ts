import { Result } from '../../shared/result.ts';
import { Order } from '../../domain/entities/order.ts';
import { OrderId } from '../../domain/value-objects/order-items.ts';
import { AppError } from '../dto/errors.ts';

export interface OrderRepository {
  save(order: Order): Promise<Result<void, AppError>>;
  findById(id: OrderId): Promise<Result<Order | null, AppError>>;
  exists(id: OrderId): Promise<Result<boolean, AppError>>;
}

export interface PricingService {
  calculatePrice(productId: string, quantity: number): Promise<Result<{
    price: number;
    currency: string;
  }, AppError>>;
}

export interface EventBus {
  publish(events: ReadonlyArray<any>): Promise<Result<void, AppError>>;
}

export interface Clock {
  now(): Date;
}