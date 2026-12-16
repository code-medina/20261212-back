export class AppError extends Error {
  public readonly name: string;
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(message: string, statusCode: number, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.name = this.constructor.name;
    this.details = details;

    // Mantiene el stack trace limpio en TypeScript/Node
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this);
  }
}
