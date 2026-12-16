import { AppError } from './appError.js';

export class ForbiddenError extends AppError {
  constructor(message: string = 'Acceso denegado', statusCode: number = 403, details?: unknown) {
    super(message, statusCode, details);
  }
}
