import type { NextFunction, Request, Response } from 'express';
import { userService } from './user.service.js';
import { CreateUserSchema } from './user.schema.js';
import { UnauthorizedError } from '../../shared/errors/unauthorizedError.js';
import { NotFoundError } from '../../shared/errors/notFoundError.js';
type UserServiceType = typeof userService;

export class UserController {
  constructor(private readonly service: UserServiceType) {}
  async createProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const { name } = CreateUserSchema.parse(req.body);
      console.log('create profile controller');
      const { authProviderId: neonId, email } = req.auth!;

      const newUser = await this.service.createUser(name, email!, neonId);

      return res.status(201).json({ message: 'create new user', success: true, data: newUser });
    } catch (error) {
      next(error);
    }
  }
  async showProfile(req: Request, res: Response, next: NextFunction) {
    try {
      console.log('show profile ');
      /*  if (!req.user?.id) {
        throw new AppError('No autenticado', 401);
      } */
      const userId = req.user?.id;
      if (!userId) throw new UnauthorizedError();

      const user = await this.service.getUser(userId!);
      if (!user) throw new NotFoundError();

      return res.status(200).json({ message: 'show profile', success: true, data: user });
    } catch (error) {
      next(error);
    }
  }
}
export const userController = new UserController(userService);
