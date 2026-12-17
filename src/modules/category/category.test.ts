import { CategoryController } from './category.controller.js';
import { categoryService } from './category.service.js';
import { describe, vi, it, Mocked, expect, beforeEach } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import '../../shared/types/express.d.ts';
import { Category } from '../../entities/category.entity.ts';
import { ConflictError } from '../../shared/errors/conflictError.ts';
import { ZodError } from 'zod';

describe('[ CategoryController class ]', () => {
  const serviceMock: Mocked<typeof categoryService> = {
    create: vi.fn(),
    getAll: vi.fn(),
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

  it('Create new category ok', async () => {
    const newCategory: Category = {
      id: 'idmock',
      name: 'new category',
      createdAt: new Date(),
    };
    req.body = { name: newCategory.name };
    serviceMock.create.mockResolvedValue(newCategory);
    const categoryController = new CategoryController(serviceMock);
    await categoryController.create(req as Request, res as Response, next as NextFunction);

    expect(res.status).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: 'new category ok',
      data: newCategory,
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('Create new category error conflict', async () => {
    const newCategory: Category = {
      id: 'idmock',
      name: 'new category',
      createdAt: new Date(),
    };
    req.body = { name: newCategory.name };
    const conflictError = new ConflictError();
    serviceMock.create.mockRejectedValue(conflictError);
    const categoryController = new CategoryController(serviceMock);
    await categoryController.create(req as Request, res as Response, next as NextFunction);

    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(conflictError);
  });
  it('Create new category error inputs', async () => {
    req.body = { name: '' };
    const categoryController = new CategoryController(serviceMock);
    await categoryController.create(req as Request, res as Response, next as NextFunction);

    expect(serviceMock.getAll).not.toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ZodError));
  });
  it('Get all categories ok', async () => {
    const list: Category[] = [];
    serviceMock.getAll.mockResolvedValue(list);
    const categoryController = new CategoryController(serviceMock);
    await categoryController.getAll(req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ success: true, message: 'category list', data: list });
    expect(next).not.toHaveBeenCalled();
  });
  it('Get all categories error', async () => {
    const error = new Error();
    serviceMock.getAll.mockRejectedValue(error);
    const categoryController = new CategoryController(serviceMock);
    await categoryController.getAll(req as Request, res as Response, next);

    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(Error));
  });
});
