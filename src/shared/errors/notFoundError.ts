import { AppError } from './appError.js';

export class NotFoundError extends AppError {
  constructor(
    message: string = 'Recurso no encontrado',
    statusCode: number = 400,
    details?: unknown,
  ) {
    super(message, statusCode, details);
  }
}
