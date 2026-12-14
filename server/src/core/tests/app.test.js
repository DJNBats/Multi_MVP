import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../app.js';

describe('API — Fase 0', () => {
  it('GET /api/health responde ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it.each(['alojamento', 'estagios'])('o módulo %s está montado', async (m) => {
    const res = await request(app).get(`/api/${m}`);
    expect(res.status).toBe(200);
    expect(res.body.modulo).toBe(m);
  });

  it('rota desconhecida dá 404 no formato de erro', async () => {
    const res = await request(app).get('/api/nao-existe');
    expect(res.status).toBe(404);
    expect(res.body.erro).toMatch(/não encontrada/);
  });
});
