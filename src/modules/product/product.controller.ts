import type { NextFunction, Response, Request } from 'express';
import { productService } from './product.service.js';
import { CreateProductSchema } from './product.schema.js';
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
}
export const productController = new ProductController(productService);
