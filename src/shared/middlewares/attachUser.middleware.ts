import type { Request, Response, NextFunction } from 'express';
// src/shared/middlewares/attachUser.ts
import type { RequestHandler } from 'express';
import { ForbiddenError } from '../errors/forbiddenError.js';
import { UnauthorizedError } from '../errors/unauthorizedError.js';
import { NotFoundError } from '../errors/notFoundError.js';
import { AppDataSource } from '../../config/data-source.js';
import { User } from '../../entities/user.entity.js';

export const attachUser: RequestHandler = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.auth?.authProviderId) {
      throw new UnauthorizedError('No autenticado');
    }

    // Buscamos solo los campos necesarios en tu tabla users de Postgres
    const userRepository = AppDataSource.getRepository(User);

    const user = await userRepository.findOne({
      where: { neonId: req.auth.authProviderId },
      select: { id: true, role: true, active: true },
    });

    if (!user) {
      throw new NotFoundError('Debes completar tu perfil antes de continuar');
    }

    if (!user.active) {
      throw new ForbiddenError('Tu cuenta se encuentra desactivada');
    }

    // Guardamos solo lo esencial para trabajar en los controladores
    req.user = {
      id: user.id,
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};
