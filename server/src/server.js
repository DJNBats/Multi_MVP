// Liga à base de dados e arranca a API. O app.js só cria a aplicação (para os testes).
import { env } from '#config/env.js';
import { ligarBaseDeDados, desligarBaseDeDados } from '#config/db.js';
import app from './app.js';

await ligarBaseDeDados(env.MONGODB_URI, env.MONGODB_DB);
const servidor = app.listen(env.PORT, () => console.log(`API em http://localhost:${env.PORT}`));

// O Render envia SIGTERM a cada novo deploy: fecha os pedidos e a ligação à base antes de sair.
async function parar(sinal) {
  console.log(`${sinal}: a parar a API`);
  servidor.close();
  await desligarBaseDeDados();
  process.exit(0);
}
process.on('SIGTERM', parar);
process.on('SIGINT', parar);
