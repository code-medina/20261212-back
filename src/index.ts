import express, { type Request, type Response, type NextFunction } from 'express';

const app = express();

app.get('/health ', (req: Request, res: Response) => {
  const mensaje = 'Servidor funcionando';
  res.json({ status: 'ok', mensaje });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  res.status(500).json({ error: err.message });
});

app.listen(3000, () => {
  console.log('Puerto 3000');
});
