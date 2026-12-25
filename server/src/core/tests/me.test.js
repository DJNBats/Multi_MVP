import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { arrancar, conta, sessao } from './ajuda.js';

let app;
let parar;
beforeAll(async () => ({ app, parar } = await arrancar()), 180_000);
afterAll(() => parar?.());

describe.each(['ESTUDANTE', 'PROPRIETARIO'])('/api/me: %s', (papel) => {
  const dados = conta({ email: `${papel.toLowerCase()}@exemplo.cv`, papel });
  let agente;
  let cookieAntigo;
  beforeAll(async () => {
    agente = await sessao(app, dados);
  });

  it('T08 sem cookie, token alterado ou expirado dá 401', async () => {
    const expirado = jwt.sign({ exp: 1 }, process.env.JWT_SECRET, { subject: 'x' });
    expect((await request(app).get('/api/me')).status).toBe(401);
    for (const token of ['abc.def.ghi', expirado]) {
      const res = await request(app).get('/api/me').set('Cookie', `sessao=${token}`);
      expect(res.status).toBe(401);
    }
  });

  it('T09 devolve o perfil sem hash', async () => {
    const res = await agente.get('/api/me');
    expect(res.body).toMatchObject({ email: dados.email, papel });
    expect(res.body.passwordHash).toBeUndefined();
  });

  it('T10 atualiza', async () => {
    const res = await agente.patch('/api/me').send({ ilha: 'São Vicente' });
    expect(res.body.ilha).toBe('São Vicente');
  });

  it('T11 não deixa mudar papel nem estado', async () => {
    for (const corpo of [{ papel: 'ADMINISTRADOR' }, { estado: 'ATIVA' }]) {
      expect((await agente.patch('/api/me').send(corpo)).status).toBe(400);
    }
    expect((await agente.get('/api/me')).body.papel).toBe(papel);
  });

  it('T13 não elimina com password errada', async () => {
    expect((await agente.delete('/api/me').send({ password: 'errada123' })).status).toBe(400);
    expect((await agente.get('/api/me')).status).toBe(200);
  });

  it('T14 a T16 elimina e corta o acesso', async () => {
    const login = { email: dados.email, password: dados.password };
    const entrada = await request(app).post('/api/auth/login').send(login);
    cookieAntigo = entrada.headers['set-cookie'][0].split(';')[0];
    expect((await agente.delete('/api/me').send({ password: dados.password })).status).toBe(204);
    expect((await request(app).get('/api/me').set('Cookie', cookieAntigo)).status).toBe(401);
    expect((await request(app).post('/api/auth/login').send(login)).status).toBe(403);
    const doc = await mongoose.connection.collection('users').findOne({ email: dados.email });
    expect(doc.estado).toBe('ELIMINADA');
  });
});