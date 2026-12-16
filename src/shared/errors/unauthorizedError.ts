import { AppError } from './appError.js';

export class UnauthorizedError extends AppError {
  constructor(message: string = 'No autenticado', statusCode: number = 400, details?: unknown) {
    super(message, statusCode, details);
  }
}
