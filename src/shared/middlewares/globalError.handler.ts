import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/appError.js';

export const errorHandler = (err: Error, req: Request, res: Response, _next: NextFunction) => {
  //captura error de middleware express.json que va antes de las rutas
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({
      success: false,

      error: 'JSON malformado en el cuerpo de la petición',
    });
  }
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  res.status(500).json({
    success: false,
    error: `Internal server error: ${req.method} ${req.originalUrl}`,
  });
};
