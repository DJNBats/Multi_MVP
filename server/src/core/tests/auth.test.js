import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { arrancar, conta, sessao } from './ajuda.js';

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

describe('registo: casos limite', () => {
  it('T19 dois registos ao mesmo tempo com o mesmo email: só um fica', async () => {
    const dados = conta({ email: 'corrida@exemplo.cv' });
    const respostas = await Promise.all([registar(dados), registar(dados)]);
    expect(respostas.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await mongoose.connection.collection('users').countDocuments({ email: dados.email })).toBe(1);
  });

  it('T20 recusa campos a mais, como o estado', async () => {
    const res = await registar(conta({ email: 'extra@exemplo.cv', estado: 'ATIVA' }));
    expect(res.status).toBe(400);
    expect(await mongoose.connection.collection('users').countDocuments({ email: 'extra@exemplo.cv' })).toBe(0);
  });

  it('T21 a palavra-passe vai até 72 bytes, e um acento conta por dois', async () => {
    const comSenha = (email, password) => registar(conta({ email, password }));
    expect((await comSenha('b72@exemplo.cv', 'á'.repeat(36))).status).toBe(201);
    const longa = await comSenha('b74@exemplo.cv', 'á'.repeat(37));
    expect(longa.status).toBe(400);
    expect(longa.body.detalhes).toEqual([{ campo: 'password', mensagem: 'Palavra-passe demasiado longa' }]);
  });
});

// Muitas comparações bcrypt seguidas: num computador lento passam dos 5 s predefinidos.
describe('login: conta e limite de tentativas', { timeout: 20_000 }, () => {
  it('T22 bloquear a conta corta logo a sessão aberta e o login', async () => {
    const dados = conta({ email: 'bloqueada@exemplo.cv' });
    const agente = await sessao(app, dados);
    expect((await agente.get('/api/me')).status).toBe(200);

    await mongoose.connection.collection('users').updateOne({ email: dados.email }, { $set: { estado: 'BLOQUEADA' } });
    expect((await agente.get('/api/me')).status).toBe(401);
    expect((await entrar(dados.email, dados.password)).status).toBe(403);
    // Com a password errada não se fica a saber que a conta existe.
    expect((await entrar(dados.email, 'errada123')).status).toBe(401);
  });

  it('T23 o limite é por email e também trava a password certa', async () => {
    await registar(conta({ email: 'limite@exemplo.cv' }));
    await registar(conta({ email: 'livre@exemplo.cv' }));
    for (let i = 0; i < 5; i += 1) await entrar('limite@exemplo.cv', 'errada123');
    expect((await entrar(' LIMITE@exemplo.cv ', 'segredo123')).status).toBe(429);
    expect((await entrar('livre@exemplo.cv', 'segredo123')).status).toBe(200);
  });

  it('T24 os logins com sucesso não gastam tentativas', async () => {
    await registar(conta({ email: 'assiduo@exemplo.cv' }));
    for (let i = 0; i < 6; i += 1) {
      expect((await entrar('Assiduo@exemplo.cv', 'segredo123')).status).toBe(200);
    }
  });

  it('T25 o registo e o login ficam na auditoria', async () => {
    const { body } = await registar(conta({ email: 'auditoria@exemplo.cv' }));
    await entrar('auditoria@exemplo.cv', 'segredo123');
    const atorId = new mongoose.Types.ObjectId(body.id);
    const acoes = await mongoose.connection.collection('audit_logs').find({ atorId }).sort({ createdAt: 1 }).toArray();
    expect(acoes.map((a) => a.acao)).toEqual(['CONTA_CRIADA', 'SESSAO_INICIADA']);
  });
});
