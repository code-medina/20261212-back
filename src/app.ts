import 'dotenv/config';
import express, { type Response, type Request, type NextFunction } from 'express';
import cors from 'cors';
const app: express.Application = express();
//middleware
app.use(express.json());
app.use(cors());
//routes
app.get('/health', (_req, res) => {
  const fechaArgentina = new Date().toLocaleString('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
  });
  res.json({
    status: 'ok',
    date: new Date().toISOString(),
    fechaArgentina,
  });
});
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  res.status(500).json({ error: err.message });
});
export default app;
