import { Request, Response } from 'express';
import { CreateOrderUseCase } from 'src/application/use-cases/CreateOrderUseCase.ts';
import { AddItemToOrderUseCase } from 'src/application/use-cases/AddItemToOrderUseCase.ts';
import { CreateOrderDTO, AddItemToOrderDTO } from 'src//application/dto/order-dto.ts';
import { AppError } from 'src/application/dto/errors.ts';

export class OrdersController {
  constructor(
    private readonly createOrderUseCase: CreateOrderUseCase,
    private readonly addItemToOrderUseCase: AddItemToOrderUseCase
  ) {}

  async createOrder(req: Request, res: Response): Promise<void> {
    try {
      const { orderId, customerId } = req.body;

      if (!orderId || !customerId) {
        res.status(400).json({
          success: false,
          error: {
            type: 'VALIDATION',
            message: 'orderId and customerId are required'
          }
        });
        return;
      }

      const dto: CreateOrderDTO = { orderId, customerId };
      const result = await this.createOrderUseCase.execute(dto);

      if (result.ok) {
        res.status(201).json({
          success: true,
          data: result.value
        });
      } else {
        this.handleError(res, result.error);
      }
    } catch (error) {
      this.handleUnknownError(res, error);
    }
  }

  async addItemToOrder(req: Request, res: Response): Promise<void> {
    try {
      const { orderId } = req.params;
      const { productId, quantity } = req.body;

      if (!orderId || !productId || typeof quantity !== 'number' || quantity <= 0) {
        res.status(400).json({
          success: false,
          error: {
            type: 'VALIDATION',
            message: 'Invalid request parameters'
          }
        });
        return;
      }

      const dto: AddItemToOrderDTO = { orderId, productId, quantity };
      const result = await this.addItemToOrderUseCase.execute(dto);

      if (result.ok) {
        res.status(200).json({
          success: true,
          data: result.value
        });
      } else {
        this.handleError(res, result.error);
      }
    } catch (error) {
      this.handleUnknownError(res, error);
    }
  }

  private handleError(res: Response, error: AppError): void {
    const statusCode = this.getStatusCode(error);
    res.status(statusCode).json({
      success: false,
      error: {
        type: error.type,
        message: error.message
      }
    });
  }

  private handleUnknownError(res: Response, error: unknown): void {
    console.error('Unexpected error:', error);
    res.status(500).json({
      success: false,
      error: {
        type: 'UNKNOWN',
        message: 'An unexpected error occurred'
      }
    });
  }

  private getStatusCode(error: AppError): number {
    switch (error.type) {
      case 'VALIDATION':
        return 400;
      case 'NOT_FOUND':
        return 404;
      case 'CONFLICT':
        return 409;
      case 'INFRASTRUCTURE':
        return 503;
      default:
        return 500;
    }
  }
}