import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import express from 'express';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import mongoose from 'mongoose';
import { arrancar, conta } from './ajuda.js';

let app;
let parar;
let estagios;
beforeAll(async () => {
  ({ app, parar } = await arrancar());
  // Importado depois do arrancar(): o env.js lê o JWT_SECRET de teste no import.
  const { requireAuth, requireRole, requireEmpresaValidada, errorHandler } = await import(
    '#core/middleware/index.js'
  );
  // Uma rota como a do módulo Estágios para publicar vagas.
  estagios = express()
    .use(cookieParser())
    .post('/vagas', requireAuth, requireRole('EMPRESA'), requireEmpresaValidada, (_req, res) =>
      res.status(201).json({ ok: true }),
    )
    .use(errorHandler);
}, 180_000);
afterAll(() => parar?.());

const dados = conta({ nome: 'Mindelo Tech, Lda', email: 'rh@mindelotech.cv', papel: 'EMPRESA' });
const login = { email: dados.email, password: dados.password };
const registar = (corpo) => request(app).post('/api/auth/register').send(corpo);
const entrar = (corpo) => request(app).post('/api/auth/login').send(corpo);
const cookieDe = (res) => res.headers['set-cookie'][0].split(';')[0];
const users = () => mongoose.connection.collection('users');
const verificacoes = () => mongoose.connection.collection('verifications');

describe('conta de Empresa: registo', () => {
  it('E01 regista a empresa sem devolver o hash e com a validação PENDENTE', async () => {
    const res = await registar(dados);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ email: dados.email, papel: 'EMPRESA', validacao: 'PENDENTE' });
    expect(res.body.passwordHash).toBeUndefined();

    const { _id } = await users().findOne({ email: dados.email });
    const pedidos = await verificacoes().find({ userId: _id }).toArray();
    expect(pedidos).toHaveLength(1);
    expect(pedidos[0]).toMatchObject({ tipo: 'VALIDACAO_EMPRESA', estado: 'PENDENTE' });
  });

  it('E02 recusa email repetido e não cria outro pedido de validação', async () => {
    expect((await registar({ ...dados, email: dados.email.toUpperCase() })).status).toBe(409);
    expect(await verificacoes().countDocuments({ tipo: 'VALIDACAO_EMPRESA' })).toBe(1);
  });

  it('E03 recusa registo sem termos ou com password curta', async () => {
    const outra = { ...dados, email: 'outra@empresa.cv' };
    expect((await registar({ ...outra, aceitaTermos: false })).status).toBe(400);
    expect((await registar({ ...outra, password: '123' })).status).toBe(400);
    expect(await users().countDocuments({ email: outra.email })).toBe(0);
  });

  it('E04 outros papéis não criam pedido de validação', async () => {
    await registar(conta({ email: 'aluno@exemplo.cv', papel: 'ESTUDANTE' }));
    const { _id } = await users().findOne({ email: 'aluno@exemplo.cv' });
    expect(await verificacoes().countDocuments({ userId: _id })).toBe(0);
  });
});

describe('conta de Empresa: sessão e perfil', () => {
  let cookie;

  it('E05 login de empresa pendente dá cookie httpOnly', async () => {
    const res = await entrar(login);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ papel: 'EMPRESA', validacao: 'PENDENTE' });
    expect(res.headers['set-cookie'][0]).toMatch(/sessao=.+HttpOnly/);
    cookie = cookieDe(res);
  });

  it('E06 password errada dá 401', async () => {
    expect((await entrar({ ...login, password: 'errada123' })).status).toBe(401);
  });

  it('E07 /api/me mostra o perfil e atualiza o telefone', async () => {
    const perfil = await request(app).get('/api/me').set('Cookie', cookie);
    expect(perfil.body).toMatchObject({ papel: 'EMPRESA', validacao: 'PENDENTE' });

    const res = await request(app).patch('/api/me').set('Cookie', cookie).send({ telefone: '2321234' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ telefone: '2321234', validacao: 'PENDENTE' });
  });

  it('E08 a empresa não muda o papel nem o estado', async () => {
    for (const corpo of [{ papel: 'ADMINISTRADOR' }, { estado: 'ATIVA' }]) {
      expect((await request(app).patch('/api/me').set('Cookie', cookie).send(corpo)).status).toBe(400);
    }
  });

  it('E09 só a empresa validada passa no requireEmpresaValidada', async () => {
    expect((await request(estagios).post('/vagas').set('Cookie', cookie)).status).toBe(403);

    const { _id } = await users().findOne({ email: dados.email });
    await verificacoes().updateOne({ userId: _id }, { $set: { estado: 'VERIFICADA' } });
    expect((await request(estagios).post('/vagas').set('Cookie', cookie)).status).toBe(201);
    expect((await request(app).get('/api/me').set('Cookie', cookie)).body.validacao).toBe('VERIFICADA');

    const aluno = cookieDe(await entrar({ email: 'aluno@exemplo.cv', password: 'segredo123' }));
    expect((await request(estagios).post('/vagas').set('Cookie', aluno)).status).toBe(403);
    expect((await request(estagios).post('/vagas')).status).toBe(401);
  });
});

describe('conta de Empresa: eliminação', () => {
  const pendente = conta({ nome: 'Porto Grande, SA', email: 'geral@portogrande.cv', papel: 'EMPRESA' });
  let cookie;

  beforeAll(async () => {
    await registar(pendente);
    cookie = cookieDe(await entrar({ email: pendente.email, password: pendente.password }));
  });

  it('E10 não elimina com password errada', async () => {
    const res = await request(app).delete('/api/me').set('Cookie', cookie).send({ password: 'errada123' });
    expect(res.status).toBe(400);
    expect((await request(app).get('/api/me').set('Cookie', cookie)).status).toBe(200);
  });

  it('E11 elimina, corta a sessão e o login, e fecha o pedido pendente', async () => {
    const res = await request(app).delete('/api/me').set('Cookie', cookie).send({ password: pendente.password });
    expect(res.status).toBe(204);
    expect((await request(app).get('/api/me').set('Cookie', cookie)).status).toBe(401);
    expect((await entrar({ email: pendente.email, password: pendente.password })).status).toBe(403);

    const doc = await users().findOne({ email: pendente.email });
    expect(doc.estado).toBe('ELIMINADA');
    const pedido = await verificacoes().findOne({ userId: doc._id });
    expect(pedido).toMatchObject({ estado: 'EXPIRADA', motivo: 'Conta eliminada' });
  });
});

describe('conta de Empresa: decisão do Administrador', () => {
  it('E12 rejeitada não publica; conta sempre o pedido mais recente', async () => {
    const empresa = conta({ nome: 'Ilhéu, Lda', email: 'rh@ilheu.cv', papel: 'EMPRESA' });
    await registar(empresa);
    const cookie = cookieDe(await entrar({ email: empresa.email, password: empresa.password }));
    const { _id: userId } = await users().findOne({ email: empresa.email });
    const publicar = async () => (await request(estagios).post('/vagas').set('Cookie', cookie)).status;
    const validacao = async () => (await request(app).get('/api/me').set('Cookie', cookie)).body.validacao;

    await verificacoes().updateOne({ userId }, { $set: { estado: 'REJEITADA' } });
    expect([await publicar(), await validacao()]).toEqual([403, 'REJEITADA']);

    const { pedirValidacaoEmpresa } = await import('#core/admin/verification.service.js');
    const novo = await pedirValidacaoEmpresa(userId);
    expect([await publicar(), await validacao()]).toEqual([403, 'PENDENTE']);

    await verificacoes().updateOne({ _id: novo._id }, { $set: { estado: 'VERIFICADA' } });
    expect([await publicar(), await validacao()]).toEqual([201, 'VERIFICADA']);
  });
});
