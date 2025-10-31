import express from 'express';
import { json } from 'express';
import { createOrdersRouter } from './routes/orders.routes.ts';
import { EventBus } from '../../application/ports/ports.ts';
import { InMemoryOrderRepository } from '../persistence/InMemoryOrderRepository.ts';
import { StaticPricingService } from '../adapters/StaticPricingService.ts';

export function createApp(eventBus: EventBus) {
  const app = express();

  // Middlewares
  app.use(json());

  // Repositories and Services
  const orderRepository = new InMemoryOrderRepository();
  const pricingService = new StaticPricingService();

  // Routes
  app.use('/api/orders', createOrdersRouter(orderRepository, pricingService, eventBus));

  // Error handling middleware
  app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
      success: false,
      error: {
        type: 'UNKNOWN',
        message: 'An unexpected error occurred'
      }
    });
  });

  return app;
}