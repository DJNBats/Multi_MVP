# 0003 — Estrutura de pastas e ligação dos módulos

**Contexto.** Vários grupos a trabalhar no mesmo repositório.

**Decisão.** Uma pasta por módulo no client e no server, ligada ao núcleo por um único `index.js` e listada em `modules.js`. Coleções com o prefixo do módulo. Regras aplicadas por CODEOWNERS, proteção de branches, ESLint e CI.

**Consequências.** Cada grupo trabalha na sua pasta sem conflitos; o que é partilhado passa para o núcleo por *pedido-nucleo*.
