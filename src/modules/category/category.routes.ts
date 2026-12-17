import { Router, type NextFunction, type Request, type Response } from 'express';
import { categoryController } from './category.controller.js';
export const categoryRouter: Router = Router();
categoryRouter.post('/categories', (req: Request, res: Response, next: NextFunction) =>
  categoryController.create(req, res, next),
);
categoryRouter.get('/categories', (req: Request, res: Response, next: NextFunction) =>
  categoryController.getAll(req, res, next),
);
