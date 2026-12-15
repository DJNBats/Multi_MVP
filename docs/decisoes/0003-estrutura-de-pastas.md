# 0003 — Estrutura de pastas e ligação dos módulos

**Contexto.** Vários grupos a trabalhar no mesmo repositório.

**Decisão.** Uma pasta por módulo no client e no server, ligada ao núcleo por um único `index` (`index.ts` no client, `index.js` no server) e listada em `modules.ts` / `modules.js`. Coleções com o prefixo do módulo. Regras aplicadas por CODEOWNERS, proteção da `dev` e da `main` (só por PR, CI verde e aprovação do dono da pasta), ESLint e CI.

**Consequências.** Cada grupo trabalha na sua pasta sem conflitos; o que é partilhado passa para o núcleo por *pedido-nucleo*.
