// Testa a ligação ao MongoDB com a MONGODB_URI do server/.env (tarefa da Sprint 1).
// Na pasta server:  node --env-file=.env src/scripts/verificar-base-de-dados.js
// Confirma que liga, que lê e que escreve; no fim apaga o que escreveu.
import mongoose from 'mongoose';
import { env } from '#config/env.js';
import { ligarBaseDeDados, desligarBaseDeDados } from '#config/db.js';

if (!env.MONGODB_URI) {
  console.error('Falta a MONGODB_URI no server/.env.');
  process.exit(1);
}

try {
  await ligarBaseDeDados(env.MONGODB_URI, env.MONGODB_DB);
  const db = mongoose.connection.db;

  const inicio = Date.now();
  await db.admin().command({ ping: 1 });
  console.log(`Ping: ${Date.now() - inicio} ms`);

  const colecoes = await db.listCollections({}, { nameOnly: true }).toArray();
  const nomes = colecoes.map((c) => c.name).join(', ');
  console.log(`Coleções (${colecoes.length}): ${nomes || 'nenhuma ainda'}`);

  const teste = db.collection('_verificacao');
  await teste.insertOne({ em: new Date() });
  await teste.drop();
  console.log('Leitura e escrita: OK');
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await desligarBaseDeDados();
}
