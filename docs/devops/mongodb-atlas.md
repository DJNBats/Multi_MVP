# MongoDB Atlas — base de dados da API

Responsável: DevOps (Dalton). Tarefa da Sprint 1: «Conexão do servidor com MongoDB usando Mongoose».

## Como fica montado

| Peça | Valor |
| --- | --- |
| Cluster | Atlas M0 (gratuito) |
| Base de dados | `plataforma` (variável `MONGODB_DB`; o código usa este nome mesmo que a URI traga outro) |
| Utilizador | `gpteam`, só com `readWrite` na base `plataforma` |
| Acesso de rede | `0.0.0.0/0`, como pede a tarefa; por isso a password tem de ser longa e aleatória |
| Onde vive a URI | `server/.env` no computador de cada um e a variável `MONGODB_URI` no Render. Nunca no repositório, no ClickUp ou em grupos |

A URI tem este formato (sem a password real):

```
mongodb+srv://gpteam:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
```

## Criar no Atlas (uma vez)

1. Criar um cluster M0 num projeto do Atlas.
2. Em **Database Access**, criar o utilizador `gpteam` com uma password gerada pelo Atlas e o privilégio `readWrite` só na base `plataforma`.
3. Em **Network Access**, acrescentar `0.0.0.0/0`.
4. Em **Connect → Drivers**, copiar a URI e pôr a password no lugar de `<password>`.

## Ligar e testar

Na pasta `server`, com a URI no `.env`:

```bash
node --env-file=.env src/scripts/verificar-base-de-dados.js
```

O script liga, faz ping, lista as coleções, escreve e apaga um documento de teste. Se falhar, a mensagem diz o tipo de erro sem mostrar a URI.

Com a API a correr (`npm run dev`), `GET /api/health` responde `{"ok":true,"baseDeDados":"ligada"}`.

## Partilhar com a equipa

Enviar a URI a cada pessoa em mensagem privada. Se a URI aparecer num commit, numa captura ou num grupo, mudar logo a password do `gpteam` no Atlas e atualizar o Render: apagar o commit não chega, porque o repositório é público.
