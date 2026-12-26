# Render — publicar a API e o site

Responsável: DevOps (Dalton). Tarefa da Sprint 1: «Deploy».

## Como fica montado

| Serviço | Tipo | Pasta | Endereço esperado |
| --- | --- | --- | --- |
| `gp4ano-api` | Web service Node (plano gratuito) | `server` | `https://gp4ano-api.onrender.com` |
| `gp4ano-web` | Static site | `client` (publica `dist`) | `https://gp4ano-web.onrender.com` |

Os dois serviços estão descritos no `render.yaml` e publicam a branch `main`, só depois de o CI ficar verde (`autoDeployTrigger: checksPass`). O site reescreve `/api/*` para a API, por isso o browser vê um só endereço e o cookie de sessão funciona sem CORS (decisão 0001).

O nome `plataforma-api` não serve: `plataforma-api.onrender.com` já pertence a outro serviço do Render.

## Antes de criar

1. A `main` tem de ter o código que se quer publicar. Hoje a ligação ao MongoDB só está na `dev`: abrir o PR `dev` → `main` e juntá-lo primeiro.
2. Ter à mão a `MONGODB_URI` do utilizador `gpteam` (ver `mongodb-atlas.md`). O acesso de rede `0.0.0.0/0` já está no Atlas.

## Criar os serviços (uma vez)

1. Entrar no Render com a conta do GitHub dono do repositório e dar ao Render acesso ao repositório `Multi_MVP`.
2. **New → Blueprint**, escolher o repositório e a branch `main`. O Render lê o `render.yaml` e mostra os dois serviços.
3. Preencher as variáveis que o Render pede:
   - `MONGODB_URI`: a URI do Atlas, com a password. Nunca a copiar para o ClickUp, grupos ou capturas.
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: do painel do Cloudinary (Settings → API Keys). Sem as três, a API arranca na mesma e `/api/files` responde 503. O segredo nunca vai para o ClickUp, grupos ou capturas.
   - `EMAIL_*`, `N8N_*`: ainda não são usadas pelo código; deixar em branco até cada integração entrar.
   - `JWT_SECRET` é gerado pelo Render; `NODE_ENV`, `NODE_VERSION`, `JWT_EXPIRES_IN` e `CLIENT_URL` já vêm do ficheiro.
4. Confirmar a criação e esperar pelos dois deploys.

## Depois de criar

1. No painel, ver o endereço real de cada serviço. Se o Render tiver acrescentado um sufixo (por exemplo `gp4ano-api-ab12`), corrigir no `render.yaml` o destino da regra `/api/*` e o `CLIENT_URL`, num PR para a `dev` e depois para a `main`.
2. Testar:
   - `https://gp4ano-api.onrender.com/api/health` responde `{"ok":true,"baseDeDados":"ligada"}`.
   - `https://gp4ano-web.onrender.com/api/health` responde o mesmo (prova que a reescrita funciona).
   - `https://gp4ano-web.onrender.com/` mostra a página inicial, e uma rota do React aberta diretamente (por exemplo `/alojamento`) também abre.
3. Quando o núcleo de autenticação entrar na `main`, testar o login no site publicado: o cookie de sessão tem de ficar guardado. Se não ficar, a alternativa é um domínio próprio comum aos dois serviços (guião, secção 10).

## Notas

- No plano gratuito a API adormece depois de uns minutos sem pedidos e o primeiro pedido demora cerca de um minuto. Abrir o site uns minutos antes de cada apresentação.
- Se a API não arrancar, os logs do serviço dizem que variável falta (o `config/env.js` valida tudo no arranque) ou que a ligação ao Atlas falhou, sem mostrar a URI.
- Se o `CLOUDINARY_API_SECRET` aparecer num commit, numa captura ou num grupo, gerar uma chave nova no Cloudinary, apagar a antiga e atualizar as variáveis no Render.
- Se a `MONGODB_URI` aparecer num commit, numa captura ou num grupo, mudar logo a password do `gpteam` no Atlas e atualizar a variável no Render.
