import type { NextFunction, Response, Request } from 'express';
import { productService } from './product.service.js';
import {
  CreateProductSchema,
  ProductIdSchema,
  ProductQuerySchema,
  UpdateProductSchema,
} from './product.schema.js';
import { NotFoundError } from '../../shared/errors/notFoundError.js';
type ProductServiceType = typeof productService;
export class ProductController {
  constructor(private readonly service: ProductServiceType) {}
  async softDelete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = ProductIdSchema.parse(req.params);
      await this.service.softDelete(id);
      return res.status(200).json({ success: true, message: 'product deleted' });
    } catch (error) {
      next(error);
    }
  }
  async edit(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = ProductIdSchema.parse(req.params);
      const data = UpdateProductSchema.parse(req.body);
      const edited = await this.service.edit(id, data);
      return res.status(200).json({ success: true, message: 'Product edited', data: edited });
    } catch (error) {
      next(error);
    }
  }
  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = ProductIdSchema.parse(req.params);
      const product = await this.service.getById(id);
      if (!product) throw new NotFoundError('Producto no encontrado');
      return res.status(200).json({ success: true, message: 'product found', data: product });
    } catch (error) {
      next(error);
    }
  }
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
      const query = ProductQuerySchema.parse(req.query);
      const data = await this.service.getAll(query);
      console.log(data);
      return res.status(200).json({ success: true, message: 'list of products', data: data });
    } catch (error) {
      next(error);
    }
  }
}
export const productController = new ProductController(productService);
