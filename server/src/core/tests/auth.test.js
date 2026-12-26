import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { arrancar, conta } from './ajuda.js';

let app;
let parar;
beforeAll(async () => ({ app, parar } = await arrancar()), 180_000);
afterAll(() => parar?.());

const registar = (dados) => request(app).post('/api/auth/register').send(dados);
const entrar = (email, password) => request(app).post('/api/auth/login').send({ email, password });

describe.each(['ESTUDANTE', 'PROPRIETARIO'])('autenticação: %s', (papel) => {
  const email = `${papel.toLowerCase()}@exemplo.cv`;

  it('T01 regista sem devolver o hash', async () => {
    const res = await registar(conta({ email, papel }));
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ email, papel });
    expect(res.body.passwordHash).toBeUndefined();
  });

  it('T02 recusa email repetido, mesmo com maiúsculas', async () => {
    const res = await registar(conta({ email: email.toUpperCase(), papel }));
    expect(res.status).toBe(409);
  });

  it('T05 login dá cookie httpOnly', async () => {
    const res = await entrar(email, 'segredo123');
    expect(res.status).toBe(200);
    expect(res.headers['set-cookie'][0]).toMatch(/sessao=.+HttpOnly/);
  });

  it('T18 guarda só o hash', async () => {
    const doc = await mongoose.connection.collection('users').findOne({ email });
    expect(doc.passwordHash).toMatch(/^\$2/);
    expect(doc.password).toBeUndefined();
  });
});

describe('validação e proteção', () => {
  it.each([
    ['T03 password curta', { password: '123' }],
    ['T03 sem termos', { aceitaTermos: false }],
    ['T03 sem nome', { nome: undefined }],
    ['T04 administrador', { papel: 'ADMINISTRADOR' }],
    ['T12 operador no email', { email: { $ne: null } }],
  ])('%s dá 400', async (_nome, extra) => {
    expect((await registar(conta(extra))).status).toBe(400);
  });

  it('T06 responde igual a password errada e email inexistente', async () => {
    const a = await entrar('estudante@exemplo.cv', 'errada123');
    const b = await entrar('ninguem@exemplo.cv', 'errada123');
    expect([a.status, b.status]).toEqual([401, 401]);
    expect(a.body).toEqual(b.body);
  });

  it('T07 a sexta tentativa falhada dá 429', async () => {
    for (let i = 0; i < 5; i += 1) await entrar('forca@exemplo.cv', 'errada123');
    expect((await entrar('forca@exemplo.cv', 'errada123')).status).toBe(429);
  });

  it('T17 logout apaga o cookie', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(204);
    expect(res.headers['set-cookie'][0]).toMatch(/sessao=;/);
  });
});