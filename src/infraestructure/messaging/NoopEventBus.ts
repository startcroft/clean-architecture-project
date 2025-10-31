import { Result, ok } from '../../shared/result.ts';
import { AppError } from '../../application/dto/errors.ts';
import { EventBus } from '../../application/ports/ports.ts';
import { DomainEvent } from 'src/domain/events/order-events.ts';

export class NoopEventBus implements EventBus {
    async publish(_events: DomainEvent[]): Promise<Result<void, AppError>> {
        return ok(undefined)
    }
}