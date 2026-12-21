import { describe, it, expect, vi, beforeEach, Mocked } from 'vitest';
import { ZodError } from 'zod';
import { Request, Response, NextFunction } from 'express';

import '../../shared/types/express.d.ts';
import { UserController } from './user.controller.js';
import { userService } from './user.service.js';
import { UnauthorizedError } from '../../shared/errors/unauthorizedError.ts';
import { NotFoundError } from '../../shared/errors/notFoundError.ts';

describe('[UserController class]  ', () => {
  const userServiceMock: Mocked<typeof userService> = {
    createUser: vi.fn(),
    getUser: vi.fn(),
  };

  // Variables para req, res y next
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;

  beforeEach(() => {
    vi.clearAllMocks(); // Limpia llamadas anteriores entre tests
    vi.resetAllMocks(); // Limpia historial Y comportamientos mockeados anteriores
    req = { body: {}, query: {} };
    res = {
      status: vi.fn().mockReturnThis(), // Permite encadenar res.status().json()
      json: vi.fn(),
    };
    next = vi.fn();
  });

  it('createProfile ok', async () => {
    const controller = new UserController(userServiceMock);

    // 1. Agrega datos válidos que pasen CreateUserSchema.parse()
    req.body = {
      //neonId: 'idmock',
      name: 'name mock',
      //email: 'admin@gmail.com',
      // agrega aquí cualquier otro campo requerido por tu CreateUserSchema
    };
    req.auth = {
      authProviderId: 'idmock',
      email: 'admin@gmail.com',
    };

    const newUserMock = {
      id: 'idmock',
      neonId: 'idmock',
      name: 'name mock',
      email: 'admin@gmail.com',
      role: 'ADMIN' as const,
      active: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    userServiceMock.createUser.mockResolvedValue(newUserMock);
    await controller.createProfile(req as Request, res as Response, next as NextFunction);

    expect(userServiceMock.createUser).toHaveBeenCalledWith(
      req.body.name,
      'admin@gmail.com',
      'idmock',
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: 'create new user',
      success: true,
      data: newUserMock,
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('createProfile error', async () => {
    const controller = new UserController(userServiceMock);

    // 1. Agrega datos válidos que pasen CreateUserSchema.parse()
    req.body = {
      //  neonId: 'idmock',
      name: 'name mock',
      // email: 'admin@gmail.com',
    };
    req.auth = {
      authProviderId: 'idmock',
      email: 'admin@gmail.com',
    };

    const errorMock = new Error('error service');
    userServiceMock.createUser.mockRejectedValue(new Error('error service'));

    await controller.createProfile(req as Request, res as Response, next as NextFunction);

    expect(userServiceMock.createUser).toHaveBeenCalledWith(
      req.body.name,
      'admin@gmail.com',
      'idmock',
    );
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(errorMock);
  });

  it('createProfile invalid inputs', async () => {
    const controller = new UserController(userServiceMock);

    req.body = {
      email: 'email-invalido', // Forzamos que Zod falle
    };

    await controller.createProfile(req as Request, res as Response, next as NextFunction);

    expect(userServiceMock.createUser).not.toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();

    expect(next).toHaveBeenCalledWith(expect.any(ZodError));
  });

  it('showPhofile ok', async () => {
    const controller = new UserController(userServiceMock);
    // 1. Simulas lo que el middleware de auth ya dejó en req.user
    req.user = {
      id: 'user-123',
      role: 'ADMIN',
    };
    const userMock = {
      id: 'user-123',
      neonId: 'neon-123',
      name: 'Juan Perez',
      email: 'juan@gmail.com',
      role: 'ADMIN' as const,
      active: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    userServiceMock.getUser.mockResolvedValue(userMock);

    await controller.showProfile(req as Request, res as Response, next as NextFunction);
    expect(res.status).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: 'show profile',
      data: userMock,
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('showPhofile error user=undefined', async () => {
    const controller = new UserController(userServiceMock);
    // 1. Simulas lo que el middleware de auth ya dejó en req.user
    req.user = undefined;
    const unauthorizedError = new UnauthorizedError();
    await controller.showProfile(req as Request, res as Response, next as NextFunction);
    expect(userServiceMock.getUser).not.toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(unauthorizedError);
  });
  it('showPhofile error not found', async () => {
    const controller = new UserController(userServiceMock);
    // 1. Simulas lo que el middleware de auth ya dejó en req.user
    req.user = {
      id: '1',
      role: 'ADMIN',
    };

    const notFoundError = new NotFoundError();
    userServiceMock.getUser.mockResolvedValue(null);
    await controller.showProfile(req as Request, res as Response, next as NextFunction);
    expect(userServiceMock.getUser).toHaveBeenCalled();
    expect(userServiceMock.getUser).toHaveBeenCalledWith(req.user.id);

    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(notFoundError);
  });
});
