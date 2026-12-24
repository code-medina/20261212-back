import { Router } from 'express';
import { productController } from './product.controller.js';
export const productRouter: Router = Router();

productRouter.post('/products', (req, res, next) => productController.create(req, res, next));
productRouter.get('/products/:id', (req, res, next) => productController.getById(req, res, next));
productRouter.patch('/products/:id', (req, res, next) => productController.edit(req, res, next));

productRouter.delete('/products/:id', (req, res, next) =>
  productController.softDelete(req, res, next),
);
productRouter.get('/products', (req, res, next) => productController.getAll(req, res, next));
