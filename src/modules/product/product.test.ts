import { ProductController } from './product.controller.js';
import { describe, it, Mocked, expect, beforeEach, vi } from 'vitest';
import { productService } from './product.service.js';

import type { Request, Response, NextFunction } from 'express';
import '../../shared/types/express.d.ts';
import { Product } from '../../entities/product.entity.ts';
import { CreateProductType } from './product.schema.ts';
import { PaginatedResult } from '../../shared/paginations/pagination.type.ts';
import { ZodError } from 'zod';
import { randomUUID } from 'node:crypto';
import { NotFoundError } from '../../shared/errors/notFoundError.ts';
describe('[ ProductController class ]', () => {
  const serviceMock: Mocked<typeof productService> = {
    create: vi.fn(),
    getAll: vi.fn(),
    getById: vi.fn(),
    edit: vi.fn(),
    softDelete: vi.fn(),
  };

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

  it(' [ softDelete ] error id invalid', async () => {
    const id = 'invalid id';
    req.params = { id };

    const controller = new ProductController(serviceMock);
    await controller.softDelete(req as Request, res as Response, next);
    expect(serviceMock.softDelete).not.toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ZodError));
  });
  it(' [ softDelete ] error not found', async () => {
    const id = randomUUID();
    req.params = { id };
    serviceMock.softDelete.mockRejectedValue(new NotFoundError());

    const controller = new ProductController(serviceMock);
    await controller.softDelete(req as Request, res as Response, next);
    expect(serviceMock.softDelete).toHaveBeenCalledWith(id);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(NotFoundError));
  });

  it(' [ softDelete ] ok', async () => {
    const id = randomUUID();
    req.params = { id };
    serviceMock.softDelete.mockResolvedValue(true);
    const controller = new ProductController(serviceMock);
    await controller.softDelete(req as Request, res as Response, next);
    expect(serviceMock.softDelete).toHaveBeenCalledWith(id);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ success: true, message: 'product deleted' });
    expect(next).not.toHaveBeenCalled();
  });
  it(' [ edit ] error body empty', async () => {
    const id = randomUUID();

    const mockEditBody = {};

    req.params = { id };
    req.body = mockEditBody;

    const controller = new ProductController(serviceMock);
    await controller.edit(req as Request, res as Response, next);

    expect(serviceMock.edit).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ZodError));

    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
  it(' [ edit ] error id invalid', async () => {
    const id = 'invalid id';

    const mockEditBody = { name: 'name' };

    req.params = { id };
    req.body = mockEditBody;

    const controller = new ProductController(serviceMock);
    await controller.edit(req as Request, res as Response, next);

    expect(serviceMock.edit).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ZodError));

    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
  it(' [ edit ] error not found', async () => {
    const id = randomUUID();

    const mockEditBody = { name: 'name' };
    const error = new NotFoundError('producto no encontrado');

    req.params = { id };
    req.body = mockEditBody;

    serviceMock.edit.mockRejectedValue(error);
    const controller = new ProductController(serviceMock);
    await controller.edit(req as Request, res as Response, next);

    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(NotFoundError));

    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
  it(' [ edit ] ok', async () => {
    const id = randomUUID();

    const mockEditBody = { name: 'name' };
    const mockResolvedValue: Product = {
      id: '',
      name: mockEditBody.name,
      description: null,
      price: 0,
      stock: 0,
      sku: '',
      categoryId: null,
      category: null,
      active: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    req.params = { id };
    req.body = mockEditBody;

    serviceMock.edit.mockResolvedValue(mockResolvedValue);
    const controller = new ProductController(serviceMock);
    await controller.edit(req as Request, res as Response, next);

    expect(next).not.toHaveBeenCalled();

    expect(res.status).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ data: mockResolvedValue }));

    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });
  it(' [ getById ] error invalid id ', async () => {
    const id = 'invalid id';
    req.params = { id };
    const controller = new ProductController(serviceMock);
    await controller.getById(req as Request, res as Response, next);
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ZodError));

    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
  it(' [ getById ] error service ', async () => {
    const id = randomUUID();
    req.params = { id };
    const error = new Error('some error');
    serviceMock.getById.mockRejectedValue(error);
    const controller = new ProductController(serviceMock);
    await controller.getById(req as Request, res as Response, next);
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(Error));

    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
  it(' [ getById ] not found ', async () => {
    const id = randomUUID();
    req.params = { id };
    serviceMock.getById.mockResolvedValue(null);
    const controller = new ProductController(serviceMock);
    await controller.getById(req as Request, res as Response, next);
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(NotFoundError));

    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
  it(' [ getById ] ok', async () => {
    const id = randomUUID();
    req.params = { id };
    const mockResolvedValue: Product = {
      id,
      name: 'mock',
      description: null,
      price: 100,
      stock: 1,
      sku: 'PROD-123',
      categoryId: null,
      category: null,
      active: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    serviceMock.getById.mockResolvedValue(mockResolvedValue);
    const controller = new ProductController(serviceMock);
    await controller.getById(req as Request, res as Response, next);
    expect(next).not.toHaveBeenCalled();

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: mockResolvedValue,
      message: 'product found',
    });
  });
  it(' [ getAll ] error query', async () => {
    req.query = { page: 'a', limit: 'b' };
    const controller = new ProductController(serviceMock);
    await controller.getAll(req as Request, res as Response, next as NextFunction);
    expect(res.status).not.toHaveBeenCalled();
    expect(serviceMock.getAll).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ZodError));
  });

  it(' [ getAll ] error service', async () => {
    serviceMock.getAll.mockRejectedValue(new Error('some error'));
    const controller = new ProductController(serviceMock);
    await controller.getAll(req as Request, res as Response, next as NextFunction);
    expect(res.status).not.toHaveBeenCalled();
    expect(serviceMock.getAll).toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(new Error('some error'));
  });

  it(' [ getAll ] ok', async () => {
    const mockData: PaginatedResult<Product> = {
      data: [],
      meta: {
        total: 0,
        page: 0,
        limit: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
      },
    };

    // Y luego lo pasas al mock:
    serviceMock.getAll.mockResolvedValue(mockData);
    const controller = new ProductController(serviceMock);
    await controller.getAll(req as Request, res as Response, next as NextFunction);
    expect(res.status).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: 'list of products',
      data: mockData,
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('[ create ] error conflictError', async () => {
    // 1. Datos de entrada (simulando lo que llega validado de Zod)
    const mockCreateProductInput: CreateProductType = {
      name: 'Remera Algodón Premium',
      description: 'Remera cuello redondo 100% algodón peinado',
      price: 25000.0,
      stock: 50,
      sku: 'PRD-8K4M9P',
      categoryId: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    };

    // 2. Entidad completa devuelta por TypeORM (repository.save)
    const mockProduct: Product = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Remera Algodón Premium',
      description: 'Remera cuello redondo 100% algodón peinado',
      price: 25000.0,
      stock: 50,
      sku: 'PRD-8K4M9P',
      categoryId: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
      category: null,
      active: true,
      createdAt: new Date('2026-12-18T15:30:00.000Z'),
      updatedAt: new Date('2026-12-18T15:30:00.000Z'),
    };

    req.body = { ...mockCreateProductInput };
    serviceMock.create.mockResolvedValue(mockProduct);
    const controller = new ProductController(serviceMock);
    await controller.create(req as Request, res as Response, next as NextFunction);
    expect(res.status).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: mockProduct,
      message: 'create new product',
    });
    expect(next).not.toHaveBeenCalled();
  });
  it('[ create ] ok', async () => {
    // 1. Datos de entrada (simulando lo que llega validado de Zod)
    const mockCreateProductInput: CreateProductType = {
      name: 'Remera Algodón Premium',
      description: 'Remera cuello redondo 100% algodón peinado',
      price: 25000.0,
      stock: 50,
      sku: 'PRD-8K4M9P',
      categoryId: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    };

    // 2. Entidad completa devuelta por TypeORM (repository.save)
    const mockProduct: Product = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Remera Algodón Premium',
      description: 'Remera cuello redondo 100% algodón peinado',
      price: 25000.0,
      stock: 50,
      sku: 'PRD-8K4M9P',
      categoryId: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
      category: null,
      active: true,
      createdAt: new Date('2026-12-18T15:30:00.000Z'),
      updatedAt: new Date('2026-12-18T15:30:00.000Z'),
    };

    req.body = { ...mockCreateProductInput };
    serviceMock.create.mockResolvedValue(mockProduct);
    const controller = new ProductController(serviceMock);
    await controller.create(req as Request, res as Response, next as NextFunction);
    expect(res.status).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: mockProduct,
      message: 'create new product',
    });
    expect(next).not.toHaveBeenCalled();
  });
});
