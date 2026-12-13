import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from './app.js';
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
