import { stockService } from './stock.service.js';
import type { Request, Response, NextFunction } from 'express';
import { CreateStockMovementSchema, StockIdSchema, StockQuerySchema } from './stock.schema.js';
import { ProductIdSchema } from '../product/product.schema.js';
type StockServiceType = typeof stockService;
export class StockController {
  constructor(private readonly service: StockServiceType) {}
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = CreateStockMovementSchema.parse(req.body);
      const userId = req.auth!.authProviderId; // most provider to req.auth
      const { movement, productUpdated } = await this.service.registerMovement({ ...data, userId });
      return res.status(201).json({
        success: true,
        message: 'create new stock movement',
        data: { movement, productUpdated },
      });
    } catch (error) {
      next(error);
    }
  }
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const query = StockQuerySchema.parse(req.query);
      const { data, meta } = await this.service.getAll(query);

      return res
        .status(200)
        .json({ success: true, message: 'list of stock movements', data: { data, meta } });
    } catch (error) {
      next(error);
    }
  }
  async getByProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const { productId } = StockIdSchema.parse(req.params);
      const query = StockQuerySchema.parse(req.query);
      console.log(query);
      const { data, meta } = await this.service.getByProduct(query, productId);

      return res
        .status(200)
        .json({ success: true, message: 'list of stock movements', data: { data, meta } });
    } catch (error) {
      next(error);
    }
  }
}
export const stockController = new StockController(stockService);
