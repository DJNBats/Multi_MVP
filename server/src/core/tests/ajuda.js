// MongoDB em memória para os testes: nunca toca na base real.
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';

export async function arrancar() {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'segredo-apenas-para-testes-com-32-caracteres';
  const mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  const { default: app } = await import('../../app.js');
  await mongoose.model('User').init();
  return {
    app,
    parar: async () => {
      await mongoose.disconnect();
      await mongo.stop();
    },
  };
}

export const conta = (extra = {}) => ({
  nome: 'Ana Teste',
  email: 'ana@exemplo.cv',
  password: 'segredo123',
  papel: 'ESTUDANTE',
  aceitaTermos: true,
  ...extra,
});

export async function sessao(app, dados) {
  await request(app).post('/api/auth/register').send(dados);
  const agente = request.agent(app);
  await agente.post('/api/auth/login').send({ email: dados.email, password: dados.password });
  return agente;
}