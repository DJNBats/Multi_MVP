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

// Muitas comparações bcrypt seguidas: num computador lento passam dos 5 s predefinidos.
describe('/api/me: casos limite', { timeout: 20_000 }, () => {
  const dados = conta({ email: 'limites@exemplo.cv' });
  let agente;
  let id;
  beforeAll(async () => {
    agente = await sessao(app, dados);
    ({ id } = (await agente.get('/api/me')).body);
  });

  it('T26 recusa um token sem assinatura, com outro segredo ou de uma conta que não existe', async () => {
    const tokens = [
      jwt.sign({}, '', { subject: id, algorithm: 'none' }),
      jwt.sign({}, 'outro-segredo', { subject: id }),
      jwt.sign({}, process.env.JWT_SECRET, { subject: String(new mongoose.Types.ObjectId()) }),
    ];
    for (const token of tokens) {
      const res = await request(app).get('/api/me').set('Cookie', `sessao=${token}`);
      expect(res.status).toBe(401);
    }
  });

  it('T27 limpa os espaços e recusa corpo vazio, email e nome curto', async () => {
    expect((await agente.patch('/api/me').send({ nome: '  Ana Lima  ' })).body.nome).toBe('Ana Lima');
    for (const corpo of [{}, { email: 'novo@exemplo.cv' }, { nome: ' A ' }]) {
      expect((await agente.patch('/api/me').send(corpo)).status).toBe(400);
    }
    expect((await agente.get('/api/me')).body).toMatchObject({ nome: 'Ana Lima', email: dados.email });
  });

  it('T28 a sexta password errada ao eliminar dá 429 e a conta continua ativa', async () => {
    for (let i = 0; i < 5; i += 1) await agente.delete('/api/me').send({ password: 'errada123' });
    expect((await agente.delete('/api/me').send({ password: dados.password })).status).toBe(429);
    expect((await agente.get('/api/me')).status).toBe(200);
  });

  it('T29 os módulos só leem o id, o nome e o papel de outra conta', async () => {
    const { obterPerfilPublico } = await import('#core/users/users.service.js');
    expect(await obterPerfilPublico(id)).toEqual({ id, nome: 'Ana Lima', papel: 'ESTUDANTE' });
    expect(await obterPerfilPublico(new mongoose.Types.ObjectId())).toBeNull();
  });
});
