import 'dotenv/config';
import express, { type Response, type Request } from 'express';
import cors from 'cors';
import { notFoundHandler } from './shared/middlewares/notFound.handler.js';
import { errorHandler } from './shared/middlewares/error.handler.js';
const app: express.Application = express();
//middleware
app.use(express.json());
app.use(cors());

//routes
app.get('/health', (_req: Request, res: Response) => {
  const fechaArgentina = new Date().toLocaleString('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
  });
  res.json({
    success: true,
    date: new Date().toISOString(),
    fechaArgentina,
  });
});
app.use(notFoundHandler);
app.use(errorHandler);
export default app;
