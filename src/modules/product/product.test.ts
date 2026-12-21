import { ProductController } from './product.controller.js';
import { describe, it, Mocked, expect, beforeEach, vi } from 'vitest';
import { productService } from './product.service.js';

import type { Request, Response, NextFunction } from 'express';
import '../../shared/types/express.d.ts';
import { Product } from '../../entities/product.entity.ts';
import { CreateProductType } from './product.schema.ts';
describe('[ ProductController class ]', () => {
  const serviceMock: Mocked<typeof productService> = {
    create: vi.fn(),
  };

  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetAllMocks();
    req = { body: {} };
    res = {
      status: vi.fn().mockReturnThis(), // Permite encadenar res.status().json()
      json: vi.fn(),
    };
    next = vi.fn();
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
