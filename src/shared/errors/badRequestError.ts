import { AppError } from './appError.js';

export class BadRequestError extends AppError {
  constructor(message: string = 'Solicitud errónea', statusCode: number = 401, details?: unknown) {
    super(message, statusCode, details);
  }
}
