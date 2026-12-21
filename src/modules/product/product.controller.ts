import type { NextFunction, Response, Request } from 'express';
import { productService } from './product.service.js';
import { CreateProductSchema } from './product.schema.js';
import { PaginationQuerySchema } from '../../shared/paginations/pagination.schema.js';
type ProductServiceType = typeof productService;
export class ProductController {
  constructor(private readonly service: ProductServiceType) {}
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = CreateProductSchema.parse(req.body);
      const newProduct = await this.service.create(data);
      return res
        .status(201)
        .json({ success: true, message: 'create new product', data: newProduct });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const query = PaginationQuerySchema.parse(req.query);
      const data = await this.service.getAll(query);
      console.log(data);
      return res.status(200).json({ success: true, message: 'list of products', data: data });
    } catch (error) {
      next(error);
    }
  }
}
export const productController = new ProductController(productService);
