import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import app from '../../app.js';
import { ligarBaseDeDados, estadoBaseDeDados } from '#config/db.js';

describe('API — Fase 0', () => {
  it('GET /api/health responde ok e mostra o estado da base de dados', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, baseDeDados: 'desligada' });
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

  it('JSON mal formado dá 400 e um corpo acima de 1 MB dá 413', async () => {
    const enviar = (corpo) => request(app).post('/api/auth/login').type('json').send(corpo);
    expect((await enviar('{"email":')).status).toBe(400);
    expect((await enviar(JSON.stringify({ email: 'a'.repeat(1024 * 1024) }))).status).toBe(413);
  });
});

describe('Ligação à base de dados', () => {
  it('sem MONGODB_URI a API arranca sem base e avisa', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await expect(ligarBaseDeDados('')).resolves.toBe(false);
    expect(aviso).toHaveBeenCalledOnce();
    expect(estadoBaseDeDados()).toBe('desligada');
    aviso.mockRestore();
  });

  it('com uma URI inválida dá um erro claro, sem mostrar a URI', async () => {
    const uri = 'isto-nao-e-uma-uri-com-password-secreta';
    const erro = await ligarBaseDeDados(uri).catch((e) => e);
    expect(erro.message).toMatch(/Não foi possível ligar ao MongoDB/);
    expect(erro.message).not.toContain('password-secreta');
  });
});
