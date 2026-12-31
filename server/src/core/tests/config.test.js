// Variáveis de ambiente e cookie de sessão em produção. O env.js lê o process.env no import,
// por isso cada teste importa os módulos de novo.
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import express from 'express';
import request from 'supertest';

// O primeiro import do zod e do jsonwebtoken é lento: fica fora do tempo dos testes.
beforeAll(() => import('#core/auth/auth.cookie.js'), 60_000);
beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllEnvs());

const definir = (variaveis) => Object.entries(variaveis).forEach(([nome, valor]) => vi.stubEnv(nome, valor));
const PRODUCAO = { NODE_ENV: 'production', MONGODB_URI: 'mongodb://exemplo', JWT_SECRET: 'segredo-de-producao' };

describe('env', () => {
  it.each(['MONGODB_URI', 'JWT_SECRET'])('C01 em produção não arranca sem %s', async (nome) => {
    for (const valor of [undefined, '']) {
      vi.resetModules();
      definir({ ...PRODUCAO, [nome]: valor });
      const erro = await import('#config/env.js').catch((e) => e);
      expect(erro.message).toBe(`Variáveis de ambiente inválidas ou em falta: ${nome}`);
    }
  });

  it('C02 em desenvolvimento arranca sem elas', async () => {
    definir({ NODE_ENV: 'development', MONGODB_URI: undefined, JWT_SECRET: undefined, PORT: undefined });
    expect((await import('#config/env.js')).env).toMatchObject({ PORT: 4000, MONGODB_DB: 'plataforma' });
  });
});

describe('cookie de sessão', () => {
  it.each([
    ['production', true],
    ['development', false],
  ])('C03 em %s: httpOnly, SameSite=Lax, 8 horas e Secure=%s', async (NODE_ENV, seguro) => {
    definir({ ...PRODUCAO, NODE_ENV, JWT_EXPIRES_IN: '8h' });
    const { iniciarSessao, lerToken } = await import('#core/auth/auth.cookie.js');
    const app = express().get('/', (_req, res) => {
      iniciarSessao(res, { id: 'conta-1' });
      res.end();
    });
    const cookie = (await request(app).get('/')).headers['set-cookie'][0];
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);
    expect(cookie).toMatch(/Max-Age=28800;/);
    expect(/; Secure/.test(cookie)).toBe(seguro);

    const token = lerToken(cookie.match(/sessao=([^;]+)/)[1]);
    expect(token.sub).toBe('conta-1');
    expect(token.exp - token.iat).toBe(8 * 60 * 60);
  });
});
