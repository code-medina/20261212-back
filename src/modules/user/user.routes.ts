import { Router } from 'express';
import { userController } from './user.controller.js';

export const userRouter: Router = Router();

userRouter.post('/me', (req, res, next) => userController.createProfile(req, res, next));
userRouter.get('/me', (req, res, next) => userController.showProfile(req, res, next));
