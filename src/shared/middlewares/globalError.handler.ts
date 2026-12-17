import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/appError.js';
import { ZodError } from 'zod';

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
  if (err instanceof ZodError) {
    return res.status(400).json({
      sucess: false,
      error: 'Error de validación en los datos enviados',
      details: err.issues.map((issue) => ({
        campo: issue.path.join('.'), // Ej: "usuario.email"
        mensaje: issue.message,
      })),
    });
  }

  res.status(500).json({
    success: false,
    error: `Internal server error: ${req.method} ${req.originalUrl}`,
  });
};
