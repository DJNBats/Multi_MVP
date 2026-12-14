# 0001 — Frontend e API no Render

**Contexto.** A Parte 1 do guião previa o frontend no Netlify; o Project Charter v1.1 passou tudo para o Render.

**Decisão.** O frontend é um *static site* no Render que reescreve `/api/*` para a API. Os dois serviços estão no `render.yaml`.

**Alternativas.** Netlify para o frontend; domínio próprio comum aos dois serviços.

**Consequências.** Um só endereço para o browser, por isso o cookie de sessão funciona sem CORS. A API adormece no plano gratuito.
