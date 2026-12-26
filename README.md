# Multi_MVP — Plataforma Integrada do Estudante

MVP da equipa GP4ANO (UTA): um **Núcleo** comum (contas, sessão, perfil, ficheiros, administração) e dois módulos, **Alojamento** e **Estágios**. Stack MERN: React + Vite + **TypeScript** + Tailwind no `client/` (ícones Lucide), Express + MongoDB no `server/`.

A estrutura segue o **Guião técnico de desenvolvimento — Parte 2** (`docs/guiao/`). Antes de criar um ficheiro, vê lá onde ele vai.

## Estrutura

| Pasta | O quê | Quem edita |
| --- | --- | --- |
| `client/` | Frontend (React + Vite + TypeScript) | Núcleo frontend em `src/core`, cada grupo em `src/modules/<módulo>` |
| `server/` | Backend (API Express) | Núcleo backend em `src/core`, cada grupo em `src/modules/<módulo>` |
| `docs/` | Guião, API, decisões, modelação, QA, DevOps | cada um na sua pasta |
| `automation/` | n8n (configuração e workflows exportados) | DevOps |
| `.github/` | CODEOWNERS, modelos de issue e PR, CI | Gestor e DevOps |
| `render.yaml` | Publicação no Render | DevOps |

Cada módulo tem **uma pasta no client e outra no server, com o mesmo nome** (`alojamento`, `estagios`). São as únicas pastas de código que o grupo edita. Um módulo nunca importa de outro módulo; o que é partilhado está no núcleo.

## Arrancar em casa

Precisas do Node.js indicado em `.nvmrc` (`nvm use`).

```bash
# 1) API (porta 4000)
cd server
cp .env.example .env      # preencher MONGODB_URI e JWT_SECRET
npm install
npm run dev

# 2) Frontend (porta 5173), noutro terminal
cd client
npm install
npm run dev
```

Abre http://localhost:5173. O Vite reencaminha `/api` para a API local, por isso o browser vê um só endereço, como em produção. Teste rápido: http://localhost:4000/api/health deve responder `{"ok":true,"baseDeDados":"ligada"}` (sem `MONGODB_URI`, a API arranca na mesma e mostra `"desligada"`). A ligação ao MongoDB Atlas está explicada em `docs/devops/mongodb-atlas.md`.

## Como trabalhar

1. Pega numa tarefa do sprint no ClickUp (as tarefas são atribuídas lá, não no GitHub).
2. Cria a branch a partir da `dev`: `feat/<descrição-curta>` ou `fix/<descrição-curta>` (ex.: `feat/login-estudante`).
3. Commits no formato `feat(nucleo): login do estudante`. Tipos: feat, fix, docs, test, refactor, chore, ci.
4. Antes do PR, no `client/`: `npm run lint` e `npm run typecheck`; no `server/`: `npm run lint` e `npm test`.
5. Abre o PR para a `dev`, põe o link da tarefa do ClickUp e preenche a lista de verificação. O CI tem de ficar verde e o dono da pasta aprova.
6. A `main` só recebe da `dev`, quando o Gestor decide publicar.

A `dev` e a `main` estão protegidas: ninguém faz push direto nem force push. Tudo entra por PR, com o CI verde (`server` e `client`) e uma aprovação do dono da pasta (definido em `.github/CODEOWNERS`).

Se ainda não tens permissão de escrita, faz **fork** do repositório e abre o PR a partir do teu fork.

Falta alguma coisa no núcleo? Pede no ClickUp à equipa do núcleo (backend: Dalton e Liedson; frontend: Tiago e Marley).

## Estado

**Fase 0** — estrutura criada, módulos ligados e a mostrar «em construção».
