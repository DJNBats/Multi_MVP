# n8n

1. `cp .env.example .env` e preencher.
2. `docker compose up -d` e abrir http://localhost:5678.
3. Importar os workflows de `workflows/` (um JSON por workflow, com o código AUT no nome).

A API envia eventos para o webhook com o cabeçalho do segredo `N8N_WEBHOOK_SECRET`. Nomes dos eventos: `<módulo>.<entidade>.<ação>`, por exemplo `estagios.candidatura.criada`.
