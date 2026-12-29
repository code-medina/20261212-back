import { randomUUID } from 'node:crypto';
import { vi, describe, it, expect, beforeEach } from 'vitest';

import { ZodError } from 'zod';
import { StockService } from './stock.service.js';
import { StockController } from './stock.controller.js';
import type { NextFunction, Request, Response } from 'express';
import { CreateStockMovementHttpDto, StockQuerySchema, StockQueryType } from './stock.schema.js';

import '../../shared/types/express.d.ts';
import { Product } from '../../entities/product.entity.js';
import { StockMovement } from '../../entities/stock-movement.entity.js';
import { NotFoundError } from '../../shared/errors/notFoundError.js';
// Vitest reemplaza automáticamente todos los métodos por vi.fn()
vi.mock('./stock.service.js');

describe('[ class StockController ]', () => {
  const serviceMock = vi.mocked(new StockService());
  // Ya puedes hacer: serviceMock.registerMovement.mockResolvedValue(...)
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetAllMocks();
    req = { body: {}, query: {}, params: {} };
    res = {
      status: vi.fn().mockReturnThis(), // Permite encadenar res.status().json()
      json: vi.fn(),
    };
    next = vi.fn();
  });
  it('[ method registerMovement ] ok ', async () => {
    const dataBody: CreateStockMovementHttpDto = {
      productId: randomUUID(),
      type: 'IN',
      quantity: 1,
    };
    req.body = dataBody;
    req.auth = { authProviderId: randomUUID().toString() };
    const mockMovement = {
      id: randomUUID(),
      productId: dataBody.productId,
      userId: req.auth.authProviderId,
      type: 'IN',
      quantity: 10,
      description: null,
      createdAt: new Date(),
    } as StockMovement;

    //{ ...dataBody, userId: req.auth.authProviderId,id:randomUUID() };
    const product: Product = {
      id: mockMovement.productId,
      name: 'test product',
      description: null,
      price: 0,
      stock: 1,
      sku: '',
      categoryId: null,
      category: null,
      active: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    serviceMock.registerMovement.mockResolvedValue({
      movement: mockMovement,
      productUpdated: product,
    });
    const controller = new StockController(serviceMock);
    await controller.create(req as Request, res as Response, next);
    expect(res.status).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    expect(next).not.toHaveBeenCalled();
  });
  it('[ method registerMovement ] error ', async () => {
    const dataBody: CreateStockMovementHttpDto = {
      productId: randomUUID(),
      type: 'IN',
      quantity: 1,
    };
    req.body = dataBody;
    req.auth = { authProviderId: randomUUID().toString() };

    const someError = new Error('some error');
    serviceMock.registerMovement.mockRejectedValue(someError);
    const controller = new StockController(serviceMock);
    await controller.create(req as Request, res as Response, next);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(someError);
  });

  //Producto no encontrado
  it('[ method registerMovement ] error product not found', async () => {
    const dataBody: CreateStockMovementHttpDto = {
      productId: randomUUID(),
      type: 'IN',
      quantity: 1,
    };
    req.body = dataBody;
    req.auth = { authProviderId: randomUUID().toString() };

    const someError = new NotFoundError('Producto no encontrado');
    serviceMock.registerMovement.mockRejectedValue(someError);
    const controller = new StockController(serviceMock);
    await controller.create(req as Request, res as Response, next);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(someError);
  });
  it('[ method registerMovement ] error validation', async () => {
    const dataBody = {
      productId: randomUUID(),
      type: 'NO_TYPE',
      quantity: 1,
    };
    req.body = dataBody;
    req.auth = { authProviderId: randomUUID().toString() };

    const controller = new StockController(serviceMock);
    await controller.create(req as Request, res as Response, next);
    expect(serviceMock.registerMovement).not.toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ZodError));
  });
  it('[ method getAll ] ok', async () => {
    //serviceMock.getAll.mockRersolvedValue([]);
    serviceMock.getAll.mockResolvedValue({
      data: [],
      meta: {
        total: 0,
        page: 0,
        limit: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });
    const controller = new StockController(serviceMock);
    await controller.getAll(req as Request, res as Response, next);
    expect(serviceMock.getAll).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    expect(next).not.toHaveBeenCalled();
  });
  it('[ method getAll ] error service', async () => {
    //serviceMock.getAll.mockRersolvedValue([]);
    serviceMock.getAll.mockRejectedValue(new Error('service'));
    const controller = new StockController(serviceMock);
    await controller.getAll(req as Request, res as Response, next);
    expect(res.status).not.toHaveBeenCalled();
    expect(serviceMock.getAll).toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(Error));
  });
  it('[ method getAll ] error query', async () => {
    const query = {
      page: '-1',
      limit: '-1',
    };
    req.query = query;
    //serviceMock.getAll.mockRersolvedValue([]);
    const controller = new StockController(serviceMock);
    await controller.getAll(req as Request, res as Response, next);

    expect(serviceMock.getAll).not.toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ZodError));
  });
  it('[ method getAll ] error query search', async () => {
    const query = {
      search: '',
    };
    req.query = query;
    //serviceMock.getAll.mockRersolvedValue([]);
    const controller = new StockController(serviceMock);
    await controller.getAll(req as Request, res as Response, next);

    expect(serviceMock.getAll).not.toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ZodError));
  });

  it('[ method  getByProduct ] ok', async () => {
    const controller = new StockController(serviceMock);
    const query = {
      page: '1',
      limit: '1',
    };
    req.query = query;
    req.params = { productId: randomUUID() };
    serviceMock.getByProduct.mockResolvedValue({
      data: [],
      meta: {
        page: 0,
        limit: 0,
        totalPages: 0,
        total: 0,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });
    await controller.getByProduct(req as Request, res as Response, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });
  it('[ method  getByProduct ] error service ', async () => {
    const controller = new StockController(serviceMock);
    const query = {
      page: '1',
      limit: '1',
    };
    req.query = query;
    const productId = randomUUID();
    req.params = { productId };
    serviceMock.getByProduct.mockRejectedValue(new Error());
    await controller.getByProduct(req as Request, res as Response, next);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(serviceMock.getByProduct).toHaveBeenCalledWith(StockQuerySchema.parse(query), productId);
    expect(next).toHaveBeenCalledWith(expect.any(Error));
  });

  it('[ method  getByProduct ] error validation', async () => {
    const controller = new StockController(serviceMock);
    const query = {
      page: '-1',
      limit: '1',
    };
    req.query = query;
    const productId = randomUUID();
    req.params = { productId };
    await controller.getByProduct(req as Request, res as Response, next);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(serviceMock.getByProduct).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ZodError));
  });
});
