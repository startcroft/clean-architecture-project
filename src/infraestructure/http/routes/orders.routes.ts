import { Router } from 'express';
import { OrdersController } from '../controllers/orders.controller.ts';
import { CreateOrderUseCase } from '../../../application/use-cases/CreateOrderUseCase.ts';
import { AddItemToOrderUseCase } from '../../../application/use-cases/AddItemToOrderUseCase.ts';
import { InMemoryOrderRepository } from '../../persistence/InMemoryOrderRepository.ts';
import { StaticPricingService } from '../../adapters/StaticPricingService.ts';
import { EventBus, OrderRepository, PricingService } from '../../../application/ports/ports.ts';

export function createOrdersRouter(
  orderRepository: OrderRepository = new InMemoryOrderRepository(),
  pricingService: PricingService = new StaticPricingService(),
  eventBus: EventBus
): Router {
  const router = Router();

  // Crear casos de uso
  const createOrderUseCase = new CreateOrderUseCase(
    orderRepository,
    eventBus,
    { now: () => new Date() } // Simple Clock implementation
  );

  const addItemToOrderUseCase = new AddItemToOrderUseCase(
    orderRepository,
    pricingService,
    eventBus
  );

  // Crear controlador
  const ordersController = new OrdersController(
    createOrderUseCase,
    addItemToOrderUseCase
  );

  /**
   * @swagger
   * /orders:
   *   post:
   *     summary: Create a new order
   *     tags: [Orders]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - orderId
   *               - customerId
   *             properties:
   *               orderId:
   *                 type: string
   *               customerId:
   *                 type: string
   */
  router.post('/', (req, res) => ordersController.createOrder(req, res));

  /**
   * @swagger
   * /orders/{orderId}/items:
   *   post:
   *     summary: Add an item to an existing order
   *     tags: [Orders]
   *     parameters:
   *       - in: path
   *         name: orderId
   *         required: true
   *         schema:
   *           type: string
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - productId
   *               - quantity
   *             properties:
   *               productId:
   *                 type: string
   *               quantity:
   *                 type: number
   *                 minimum: 1
   */
  router.post('/:orderId/items', (req, res) => ordersController.addItemToOrder(req, res));

  return router;
}