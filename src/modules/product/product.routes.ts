import { Router } from 'express';
import { productController } from './product.controller.js';
export const productRouter: Router = Router();

productRouter.post('/products', (req, res, next) => productController.create(req, res, next));
productRouter.get('/products', (req, res, next) => productController.getAll(req, res, next));
