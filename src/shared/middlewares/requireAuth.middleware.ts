import type { Request, Response, NextFunction } from 'express';

import { verifyAuthToken } from '../lib/authProvider.js';
import { UnauthorizedError } from '../errors/unauthorizedError.js';
export const requireAuth = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedError('Token no proporcionado');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new UnauthorizedError('Formato no valido de token');
    }

    // Llama al adaptador genérico
    req.auth = await verifyAuthToken(token);

    next();
  } catch (error) {
    next(error);
  }
};
