export type ErrorType = 'VALIDATION' | 'NOT_FOUND' | 'CONFLICT' | 'INFRASTRUCTURE';

export abstract class AppError extends Error {
  constructor(
    message: string,
    public readonly type: ErrorType,
    public readonly cause?: Error
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, cause?: Error) {
    super(message, 'VALIDATION', cause);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string, cause?: Error) {
    super(message, 'NOT_FOUND', cause);
  }
}

export class ConflictError extends AppError {
  constructor(message: string, cause?: Error) {
    super(message, 'CONFLICT', cause);
  }
}

export class InfraError extends AppError {
  constructor(message: string, cause?: Error) {
    super(message, 'INFRASTRUCTURE', cause);
  }
}
