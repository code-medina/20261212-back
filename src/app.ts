import 'dotenv/config';
import express, { type Response, type Request } from 'express';
import cors from 'cors';

import { userRouter } from './modules/user/user.routes.js';
import { categoryRouter } from './modules/category/category.routes.js';
import { notFoundHandler } from './shared/middlewares/notFound.handler.js';
import { errorHandler } from './shared/middlewares/globalError.handler.js';
import { globalRateLimiter } from './shared/middlewares/globalRateLimiter.js';
import { productRouter } from './modules/product/product.routes.js';

const app: express.Application = express();
//middleware
app.use(express.json());
app.use(cors());
app.use(globalRateLimiter);

//routes
app.get('/health', async (_req: Request, res: Response) => {
  const fechaArgentina = new Date().toLocaleString('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
  });
  res.json({
    success: true,
    date: new Date().toISOString(),
    fechaArgentina,
  });
});
//router
app.use(userRouter);
app.use(categoryRouter);
app.use(productRouter);

app.use(notFoundHandler);
app.use(errorHandler);
export default app;
