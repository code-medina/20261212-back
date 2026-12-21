import { ProductController } from './product.controller.js';
import { describe, it, Mocked, expect, beforeEach, vi } from 'vitest';
import { productService } from './product.service.js';

import type { Request, Response, NextFunction } from 'express';
import '../../shared/types/express.d.ts';
import { Product } from '../../entities/product.entity.ts';
import { CreateProductType } from './product.schema.ts';
import { PaginatedResult } from '../../shared/paginations/pagination.type.ts';
import { ZodError } from 'zod';
describe('[ ProductController class ]', () => {
  const serviceMock: Mocked<typeof productService> = {
    create: vi.fn(),
    getAll: vi.fn(),
  };

  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetAllMocks();
    req = { body: {}, query: {} };
    res = {
      status: vi.fn().mockReturnThis(), // Permite encadenar res.status().json()
      json: vi.fn(),
    };
    next = vi.fn();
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
