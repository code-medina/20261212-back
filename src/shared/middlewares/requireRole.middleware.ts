import type { NextFunction, Response, Request } from 'express';
import { UnauthorizedError } from '../errors/unauthorizedError.js';
import { ForbiddenError } from '../errors/forbiddenError.js';

type RoleUser = 'ADMIN' | 'VENDEDOR';
export const requireRole = (roles: RoleUser[]) => {
  console.log(roles);
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user || !req.user.role) throw new UnauthorizedError();

      if (!roles.some((r) => r === req.user!.role)) throw new ForbiddenError();

      next();
    } catch (error) {
      next(error);
    }
  };
};
