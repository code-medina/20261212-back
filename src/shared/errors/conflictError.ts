import { AppError } from './appError.js';

export class ConflictError extends AppError {
  constructor(message: string = 'Conflicto error', statusCode: number = 409, details?: unknown) {
    super(message, statusCode, details);
  }
}
