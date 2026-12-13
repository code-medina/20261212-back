import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from './app.js';
import { createRateLimiter } from './shared/middlewares/globalRateLimiter.js';
describe(' app test', () => {
  it('/health [GET]', async () => {
    //arrange
    const appTest = request(app);
    //act
    const response = await appTest.get('/health');
    //assert
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('success');
  });

  it('debe capturar un error 404 de not found', async () => {
    const res = await request(app)
      .post('/cualquier-ruta-inexistente')
      .set('Content-Type', 'application/json');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      error: expect.any(String),
    });
  });

  it('debe capturar un error 400 cuando se envía un JSON malformado', async () => {
    const res = await request(app)
      .post('/cualquier-ruta-para-probar-json')
      .set('Content-Type', 'application/json')
      .send('{"nombre": "incompleto"');

    expect(res.status).toBe(400); //camptura error handler y usa SintaError de express.json
    expect(res.body).toEqual({
      success: false,
      error: expect.any(String),
    });
  });
});

describe('Rate Limiter Middleware', () => {
  it('debe permitir peticiones dentro del límite y bloquear con 429 al superarlo', async () => {
    // Arrange: Creamos una app aislada con un límite de 2 peticiones
    const testApp = express();
    testApp.use(createRateLimiter({ windowMs: 60_000, limit: 2 })); //
    testApp.get('/test', (_req, res) => {
      res.status(200).json({ success: true });
    });

    // Act & Assert: Primeras 2 peticiones pasan (200)
    const res1 = await request(testApp).get('/test');
    expect(res1.status).toBe(200);
    console.log(res1.header);
    expect(res1.headers['ratelimit']).toBeDefined();

    const res2 = await request(testApp).get('/test');
    expect(res2.status).toBe(200);

    // La 3ra petición supera el límite y debe devolver 429
    const res3 = await request(testApp).get('/test');
    expect(res3.status).toBe(429);
    expect(res3.body).toEqual({
      success: false,
      error: 'Demasiadas peticiones desde esta IP, intenta de nuevo más tarde.',
    });
  });
});
