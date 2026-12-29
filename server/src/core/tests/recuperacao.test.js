// Recuperação da palavra-passe (modelação 5.4, NC08) com a base em memória e um email falso.
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createHash } from 'node:crypto';
import { arrancar, conta, sessao } from './ajuda.js';

const enviados = [];
const falso = {
  async enviar(mensagem) {
    enviados.push(mensagem);
  },
};

let app;
let parar;
beforeAll(async () => {
  ({ app, parar } = await arrancar());
  // Depois do arrancar(): o env.js tem de ler as variáveis dos testes.
  const { definirEmail } = await import('#core/lib/email/index.js');
  definirEmail(falso);
  await mongoose.model('PasswordResetToken').init();
}, 180_000);
afterAll(() => parar?.());

const pedir = (email) => request(app).post('/api/auth/forgot').send({ email });
const redefinir = (token, nova) => request(app).post('/api/auth/reset').send({ token, nova });
const entrar = (email, password) => request(app).post('/api/auth/login').send({ email, password });
const tokens = () => mongoose.connection.collection('password_reset_tokens');
const ultimoToken = (para) => new URL(enviados.filter((m) => m.para === para).at(-1).texto.match(/https?:\/\/\S+/)[0]).searchParams.get('token');
const RESPOSTA = 'Se o email existir, enviámos uma ligação para criar uma nova palavra-passe.';

async function contaComPedido(email) {
  await request(app).post('/api/auth/register').send(conta({ email }));
  expect((await pedir(email)).status).toBe(200);
  return ultimoToken(email);
}

describe('/api/auth/forgot', () => {
  it('R01 com um email sem conta responde igual e não envia nada', async () => {
    const antes = enviados.length;
    const res = await pedir('ninguem@exemplo.cv');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ mensagem: RESPOSTA });
    expect(enviados.length).toBe(antes);
  });

  it('R02 com conta: envia a ligação e guarda só o hash, válido 1 hora', async () => {
    const res = await request(app).post('/api/auth/register').send(conta({ email: 'r02@exemplo.cv' }));
    const userId = new mongoose.Types.ObjectId(res.body.id);
    expect((await pedir('R02@exemplo.cv')).body).toEqual({ mensagem: RESPOSTA });

    const mensagem = enviados.at(-1);
    expect(mensagem.para).toBe('r02@exemplo.cv');
    expect(mensagem.texto).toMatch(/\/recuperar\/nova\?token=/);
    const token = ultimoToken('r02@exemplo.cv');

    const guardado = await tokens().findOne({ userId });
    expect(guardado.tokenHash).toBe(createHash('sha256').update(token).digest('hex'));
    expect(JSON.stringify(guardado)).not.toContain(token);
    const minutos = (guardado.expiraEm - Date.now()) / 60_000;
    expect(minutos).toBeGreaterThan(58);
    expect(minutos).toBeLessThanOrEqual(60);
    expect(await mongoose.connection.collection('audit_logs').findOne({ acao: 'RECUPERACAO_PEDIDA', atorId: userId })).not.toBeNull();
  });

  it('R03 recusa um email inválido', async () => {
    expect((await pedir('nao-e-email')).status).toBe(400);
  });

  it('R04 numa conta eliminada não envia nada', async () => {
    const agente = await sessao(app, conta({ email: 'r04@exemplo.cv' }));
    await agente.delete('/api/me').send({ password: 'segredo123' });
    const antes = enviados.length;
    expect((await pedir('r04@exemplo.cv')).status).toBe(200);
    expect(enviados.length).toBe(antes);
  });

  it('R05 depois de 5 pedidos em 15 minutos responde 429', async () => {
    for (let i = 0; i < 5; i += 1) expect((await pedir('r05@exemplo.cv')).status).toBe(200);
    expect((await pedir('r05@exemplo.cv')).status).toBe(429);
  });
});

describe('/api/auth/reset', () => {
  it('R06 muda a palavra-passe: a antiga deixa de entrar e a nova entra', async () => {
    const token = await contaComPedido('r06@exemplo.cv');
    const res = await redefinir(token, 'novaSenha456');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ mensagem: 'Palavra-passe alterada' });
    expect((await entrar('r06@exemplo.cv', 'segredo123')).status).toBe(401);
    expect((await entrar('r06@exemplo.cv', 'novaSenha456')).status).toBe(200);
  });

  it('R07 a mesma ligação só serve uma vez', async () => {
    const token = await contaComPedido('r07@exemplo.cv');
    expect((await redefinir(token, 'primeiraNova1')).status).toBe(200);
    const res = await redefinir(token, 'segundaNova2');
    expect(res.status).toBe(400);
    expect(res.body.erro).toBe('Ligação inválida ou expirada');
  });

  it('R08 uma ligação expirada dá 400', async () => {
    const token = await contaComPedido('r08@exemplo.cv');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    await tokens().updateOne({ tokenHash }, { $set: { expiraEm: new Date(Date.now() - 1000) } });
    expect((await redefinir(token, 'novaSenha456')).status).toBe(400);
  });

  it('R09 usar uma ligação anula as outras da mesma conta', async () => {
    const primeiro = await contaComPedido('r09@exemplo.cv');
    expect((await pedir('r09@exemplo.cv')).status).toBe(200);
    const segundo = ultimoToken('r09@exemplo.cv');
    expect((await redefinir(segundo, 'novaSenha456')).status).toBe(200);
    expect((await redefinir(primeiro, 'outraSenha789')).status).toBe(400);
  });

  it('R10 as sessões abertas antes da mudança deixam de valer', async () => {
    const agente = await sessao(app, conta({ email: 'r10@exemplo.cv' }));
    expect((await agente.get('/api/me')).status).toBe(200);
    expect((await pedir('r10@exemplo.cv')).status).toBe(200);
    expect((await redefinir(ultimoToken('r10@exemplo.cv'), 'novaSenha456')).status).toBe(200);
    expect((await agente.get('/api/me')).status).toBe(401);

    const novo = request.agent(app);
    await novo.post('/api/auth/login').send({ email: 'r10@exemplo.cv', password: 'novaSenha456' });
    expect((await novo.get('/api/me')).status).toBe(200);
  });

  it('R11 recusa um token inventado e uma palavra-passe curta', async () => {
    expect((await redefinir('x'.repeat(43), 'novaSenha456')).status).toBe(400);
    const token = await contaComPedido('r11@exemplo.cv');
    expect((await redefinir(token, 'curta')).status).toBe(400);
    expect((await redefinir(token, 'agoraSim123')).status).toBe(200);
  });
});
