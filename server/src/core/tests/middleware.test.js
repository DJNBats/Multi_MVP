// Middlewares que o núcleo oferece aos módulos (guião, Tabela 2), sem base de dados.
import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import request from 'supertest';
import { z } from 'zod';
import { validate, requireRole, requireOwner, upload, errorHandler } from '#core/middleware/index.js';
import { AppError } from '#core/lib/AppError.js';

// Uma app pequena com a rota /r/:id, como a de um módulo.
const appCom = (...handlers) => express().use(express.json()).all('/r/:id', ...handlers).use(errorHandler);
const comUser = (user) => (req, _res, next) => {
  req.user = user;
  next();
};
const ok = (_req, res) => res.json({ ok: true });

describe('validate', () => {
  const esquemas = {
    params: z.object({ id: z.coerce.number() }),
    query: z.object({ pagina: z.coerce.number().default(1) }),
    body: z.strictObject({ titulo: z.string().trim().min(3, 'Título curto') }),
  };
  const app = appCom(validate(esquemas), (req, res) => res.json({ body: req.body, validado: req.validado }));

  it('M01 entrega o corpo limpo em req.body e o resto em req.validado', async () => {
    const res = await request(app).post('/r/7?pagina=2').send({ titulo: '  Quarto  ' });
    expect(res.body).toEqual({ body: { titulo: 'Quarto' }, validado: { params: { id: 7 }, query: { pagina: 2 } } });
  });

  it('M02 recusa com 400 e diz o campo e a mensagem', async () => {
    const res = await request(app).post('/r/7').send({ titulo: 'ab' });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ erro: 'Dados inválidos', detalhes: [{ campo: 'titulo', mensagem: 'Título curto' }] });
    expect((await request(app).post('/r/abc').send({ titulo: 'Quarto' })).body.detalhes[0].campo).toBe('id');
    expect((await request(app).post('/r/7')).status).toBe(400);
  });
});

describe('requireRole', () => {
  it.each([
    ['um papel da lista', { papel: 'EMPRESA' }, 200],
    ['outro papel', { papel: 'ESTUDANTE' }, 403],
    ['sem utilizador', undefined, 403],
  ])('M03 %s', async (_nome, user, status) => {
    const app = appCom(comUser(user), requireRole('PROPRIETARIO', 'EMPRESA'), ok);
    expect((await request(app).get('/r/1')).status).toBe(status);
  });
});

describe('requireOwner', () => {
  const ID = '64b000000000000000000001';
  const oferta = { titulo: 'Quarto', proprietarioId: 'dono' };
  const Oferta = { findById: vi.fn(async (id) => (id === ID ? oferta : null)) };
  const pedir = (id, user) =>
    request(
      appCom(comUser({ id: user }), requireOwner(Oferta, 'proprietarioId'), (req, res) => res.json(req.recurso)),
    ).get(`/r/${id}`);

  it('M04 deixa passar o dono e entrega o recurso; os outros recebem 403', async () => {
    expect((await pedir(ID, 'dono')).body).toEqual(oferta);
    expect((await pedir(ID, 'outro')).status).toBe(403);
  });

  it('M05 dá 404 se não existir; um id inválido nem chega à base', async () => {
    expect((await pedir('64b000000000000000000002', 'dono')).status).toBe(404);
    Oferta.findById.mockClear();
    expect((await pedir('nao-e-um-id', 'dono')).status).toBe(404);
    expect(Oferta.findById).not.toHaveBeenCalled();
  });
});

describe('upload', () => {
  const app = appCom(upload, (req, res) => res.json({ bytes: req.file?.size }));

  it('M06 aceita um ficheiro no campo «ficheiro» e recusa outro campo ou dois ficheiros', async () => {
    const dados = Buffer.from('abc');
    expect((await request(app).post('/r/1').attach('ficheiro', dados, 'a.pdf')).body).toEqual({ bytes: 3 });
    const outroCampo = await request(app).post('/r/1').attach('foto', dados, 'a.pdf');
    const dois = await request(app).post('/r/1').attach('ficheiro', dados, 'a.pdf').attach('ficheiro', dados, 'b.pdf');
    for (const res of [outroCampo, dois]) {
      expect(res.status).toBe(400);
      expect(res.body.erro).toBe('Envia um só ficheiro no campo «ficheiro»');
    }
  });
});

describe('errorHandler', () => {
  const falhar = (erro) =>
    request(
      appCom(() => {
        throw erro;
      }),
    ).get('/r/1');

  it('M07 um erro inesperado dá 500 sem mostrar a causa, que fica no log', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await falhar(new Error('mongodb://user:password-secreta@host'));
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ erro: 'Erro interno do servidor' });
    expect(log).toHaveBeenCalledOnce();
    log.mockRestore();
  });

  it('M08 um AppError mantém o código, a mensagem e os detalhes', async () => {
    const res = await falhar(new AppError(409, 'Já existe', [{ campo: 'nif' }]));
    expect(res.status).toBe(409);
    expect(res.body).toEqual({ erro: 'Já existe', detalhes: [{ campo: 'nif' }] });
  });
});
