// Liga à base de dados e arranca a API. O app.js só cria a aplicação (para os testes).
import { env } from '#config/env.js';
import { ligarBaseDeDados } from '#config/db.js';
import app from './app.js';

await ligarBaseDeDados(env.MONGODB_URI);
app.listen(env.PORT, () => console.log(`API em http://localhost:${env.PORT}`));
