import { CreateCategorySchema } from './category.schema.js';
import { categoryService } from './category.service.js';
import type { Request, Response, NextFunction } from 'express';
type CategoryServiceType = typeof categoryService;
export class CategoryController {
  constructor(private readonly service: CategoryServiceType) {}

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const list = await this.service.getAll();
      return res.status(200).json({ success: true, message: 'category list', data: list });
    } catch (error) {
      next(error);
    }
  }
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      console.log('category controller CREATE');

      const { name } = CreateCategorySchema.parse(req.body);

      const newCategory = await this.service.create(name);
      return res.status(201).json({ success: true, message: 'new category ok', data: newCategory });
    } catch (error) {
      next(error);
    }
  }
}
export const categoryController = new CategoryController(categoryService);
