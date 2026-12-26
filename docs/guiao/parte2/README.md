# Guião Técnico de Desenvolvimento — Parte 2

*Estrutura de pastas, convenções e ligação dos módulos ao núcleo*

> Proposta de Dalton Baptista para a tarefa «Elaborar Guião técnico de desenvolvimento parte 2» (Sprint 0). Para revisão do Gestor (Carlos Conceição) e dos TechLeads (Tiago Dongo e Marley). As figuras estão na pasta `imagens/` e o ficheiro editável é o `Guiao_Parte2_Diagramas.drawio`.

## 1. Introdução

A Parte 1 do guião fixou as regras gerais, a equipa, as fases, a stack e uma primeira árvore de pastas (secção 5). Esta Parte 2 desenvolve essa árvore até ao nível do ficheiro: diz o que vai em cada pasta, quem a edita, como cada módulo se liga ao núcleo e que nomes usar. O objetivo é que, no fim da Fase 0, qualquer elemento da equipa saiba onde criar um ficheiro sem ter de perguntar e sem mexer no trabalho dos outros.

O guião destina-se aos 13 elementos da equipa, em especial à equipa do núcleo, aos TechLeads e ao DevOps, que montam a estrutura na Fase 0. Os nomes de classes, coleções e rotas seguem a modelação UML do núcleo (Baptista, 2026a), para que o código corresponda aos diagramas.

### 1.1 Alinhamento com decisões posteriores à Parte 1

Depois da Parte 1 houve quatro decisões que mexem na estrutura e que esta parte já incorpora:

- **Só dois módulos.** Por gestão de tempo, a plataforma avança apenas com o Alojamento e os Estágios; o EducaMat foi descontinuado e não será implementado. A estrutura tem, por isso, duas pastas de módulo em cada lado.
- **Frontend também no Render.** O Project Charter v1.1 hospeda o frontend e a API no Render (Equipa GP4ANO, 2026a). O frontend passa a ser um *static site* que reescreve `/api/*` para a API, tal como a Parte 1 previa com o Netlify. A tabela «Publicação» da secção 4 da Parte 1 deve ser atualizada (ver secção 10).
- **n8n aprovado.** Entra a pasta `automation/` e um único ponto de contacto entre a API e o n8n (ver secção 9).
- **DevOps e QA.** O Dalton é o responsável de DevOps e o QA de todos os módulos. Propõe-se que a publicação e as variáveis de ambiente, que a Parte 1 atribuía ao TechLead B, passem para o DevOps, com o TechLead B como reserva.

## 2. Princípios da estrutura

1. **Uma pasta por módulo, nos dois lados.** Cada módulo tem uma pasta em `client/src/modules` e outra em `server/src/modules`, com o mesmo nome. São as únicas pastas de código que o grupo edita.
2. **O núcleo é dono do que é partilhado.** Componentes base, autenticação, ficheiros, middlewares, ligação à base de dados e os ficheiros que ligam tudo pertencem à equipa do núcleo.
3. **Um único ponto de entrada.** Cada módulo liga-se ao núcleo por um `index.js`. O núcleo nunca importa ficheiros internos de um módulo, só esse `index.js`.
4. **Dependências num só sentido.** Um módulo pode importar do núcleo; o núcleo só importa o `index.js` dos módulos; um módulo nunca importa de outro módulo.
5. **Dados separados.** Cada módulo tem coleções com o seu prefixo e nunca escreve nas coleções de outro módulo nem na `users`.
6. **Regras verificadas por máquinas.** O CODEOWNERS, a proteção das branches, o ESLint e o CI fazem cumprir estas regras, para não dependerem da memória de ninguém.
7. **Pastas vazias também entram.** O Git não guarda pastas vazias; na Fase 0, cada pasta prevista leva um ficheiro `.gitkeep`, para a estrutura existir desde o primeiro dia.

## 3. Visão geral do repositório

A árvore da Tabela 1 detalha a raiz do repositório e a Figura 1 mostra-o dividido em blocos, com a cor de quem edita cada um. As secções seguintes detalham cada pasta.

**Tabela 1 — Raiz do repositório**

```plaintext
plataforma-estudante/
├── .github/            Regras automáticas do repositório (secção 7)  (Gestor e DevOps)
├── docs/               Documentação do projeto (secção 8)  (cada um na sua pasta)
├── client/             Frontend React com Vite (secção 5)  (Núcleo e grupos)
├── server/             API Express (secção 6)  (Núcleo e grupos)
├── automation/         Configuração do n8n e workflows exportados (secção 9)  (DevOps)
├── render.yaml         Publicação no Render (secção 10)  (DevOps)
├── README.md           Como instalar e arrancar o projeto  (Gestor)
├── .editorconfig       Indentação, fim de linha e codificação iguais para todos  (TechLeads)
├── .prettierrc         Formatação automática do código  (TechLeads)
├── .gitignore          O que nunca entra no Git: node_modules, .env, dist  (TechLeads)
└── .nvmrc              Versão LTS do Node.js usada por todos e pelo Render  (TechLeads)
```

*Nota.* Quem edita cada caminho é também quem aprova as suas alterações (secção 12).

Na raiz não há `package.json`: o client e o server instalam-se e arrancam separadamente, cada um na sua pasta, com `npm install` e `npm run dev`, como o README deve explicar. Assim, cada lado tem as suas dependências e o Render constrói cada serviço a partir da sua pasta. O `.prettierrc` e o `.editorconfig` partilhados evitam PR cheios de alterações de espaços, que são a causa mais comum de conflitos de merge sem razão.

**Figura 1 — Mapa do repositório por blocos e donos**

![Figura 1 — Mapa do repositório por blocos e donos](imagens/g1.png)

**Descrição do fluxo**

1. A raiz só tem configuração partilhada: **render.yaml**, README e as regras de formatação.
2. **.github** guarda as regras automáticas: quem aprova cada pasta, os modelos de issue e de PR e o CI.
3. **client** e **server** têm a mesma forma: **core** (núcleo) e uma pasta por módulo em **modules**.
4. Cada grupo só edita a pasta do seu módulo, no client e no server (verde = Grupo A, laranja = Grupo B).
5. Os ficheiros que ligam tudo (App.jsx, modules.js, app.js) pertencem ao núcleo.
6. **docs** junta o guião, a API, as decisões, a modelação, o QA e o DevOps.
7. **automation/n8n** tem a configuração do n8n e os workflows exportados, a cargo do DevOps.

## 4. Como um módulo se liga ao núcleo

É a peça central desta parte. Cada módulo expõe um único ficheiro de entrada, `index.js`, no client e no server, e o núcleo junta esses ficheiros numa lista, `modules.js`. A Figura 2 mostra o caminho nos dois lados.

### 4.1 O contrato no frontend

O `index.js` do módulo exporta um objeto simples. As páginas são carregadas com `lazy`, para que o código de um módulo só seja descarregado quando alguém o abre. As rotas sem `papeis` são públicas, o que permite ao visitante pesquisar ofertas e vagas sem conta, como decidido na Parte 1.

**Listagem 1 — Contrato do módulo no frontend**

```javascript
// client/src/modules/alojamento/index.js
import { lazy } from 'react';

const OfertasPage = lazy(() => import('./pages/OfertasPage.jsx'));
const OfertaPage = lazy(() => import('./pages/OfertaPage.jsx'));
const MinhasOfertasPage = lazy(() => import('./pages/MinhasOfertasPage.jsx'));

export default {
  id: 'alojamento',
  nome: 'Alojamento',
  descricao: 'Quartos e casas perto da escola',
  icone: '/icons/alojamento.svg',
  rota: '/alojamento',
  rotas: [
    { index: true, Component: OfertasPage },            // pública: o visitante pesquisa
    { path: 'ofertas/:id', Component: OfertaPage },      // pública, sem contactos
    { path: 'minhas', Component: MinhasOfertasPage, papeis: ['PROPRIETARIO'] },
  ],
};
```

*Nota.* Os papéis seguem a enumeração Papel da modelação: ESTUDANTE, PROPRIETARIO, EMPRESA e ADMINISTRADOR.

O núcleo junta os módulos numa lista e o `App.jsx` cria as rotas a partir dela. O módulo indica cada página pela referência do componente (`Component`), sem escrever JSX, para o ficheiro poder continuar a chamar-se `index.js`: o Vite só aceita JSX em ficheiros `.jsx`.

**Listagem 2 — Lista de módulos e criação das rotas no núcleo**

```javascript
// client/src/modules.js  (NÚCLEO: uma linha por módulo)
import alojamento from './modules/alojamento/index.js';
import estagios from './modules/estagios/index.js';
export default [alojamento, estagios];

// client/src/App.jsx  (NÚCLEO, excerto)
<Suspense fallback={<Spinner />}>
  <Routes>
    <Route element={<AppLayout />}>
      <Route index element={<HomePage />} />
      {/* ... rotas do núcleo: /login, /registo, /perfil ... */}
      {modules.map((m) => (
        <Route key={m.id} path={m.rota}>
          {m.rotas.map((r) => {
            const pagina = <r.Component />;
            return (
              <Route key={r.path ?? 'index'} index={r.index} path={r.path}
                element={r.papeis ? <ProtectedRoute papeis={r.papeis}>{pagina}</ProtectedRoute> : pagina} />
            );
          })}
        </Route>
      ))}
    </Route>
  </Routes>
</Suspense>
```

### 4.2 O contrato no backend

No server, o `index.js` do módulo junta os routers das suas rotas e exporta o prefixo. O `app.js` do núcleo percorre a lista e monta cada módulo. O `app.js` só cria a aplicação; é o `server.js` que liga à base de dados e abre a porta. Esta separação permite que os testes importem o `app.js` sem arrancar o servidor.

**Listagem 3 — Contrato do módulo no backend e montagem no núcleo**

```javascript
// server/src/modules/alojamento/index.js
import { Router } from 'express';
import ofertaRoutes from './routes/oferta.routes.js';
import interesseRoutes from './routes/interesse.routes.js';

const router = Router();
router.use('/ofertas', ofertaRoutes);
router.use('/interesses', interesseRoutes);

export default { id: 'alojamento', prefixo: '/api/alojamento', router };

// server/src/modules.js  (NÚCLEO)
import alojamento from './modules/alojamento/index.js';
import estagios from './modules/estagios/index.js';
export default [alojamento, estagios];

// server/src/app.js  (NÚCLEO, excerto)
const app = express();
app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/me', usersRoutes);
app.use('/api/files', filesRoutes);
for (const m of modules) app.use(m.prefixo, m.router);
app.use(notFound);
app.use(errorHandler);
export default app;
```

**Figura 2 — Como um módulo se liga ao núcleo**

![Figura 2 — Como um módulo se liga ao núcleo](imagens/g2.png)

**Descrição do fluxo**

1. Cada módulo tem um único ficheiro de entrada, **index.js**, no client e no server.
2. No client, o index.js descreve o módulo (id, nome, rota e rotas) e o **modules.js** do núcleo junta a lista.
3. O **App.jsx** cria as rotas de cada módulo e protege as que exigem papel; a **HomePage** mostra um cartão por módulo.
4. No server, o index.js exporta o prefixo e o router, e o **app.js** monta-o com app.use(prefixo, router).
5. Por dentro, o módulo usa o que o núcleo oferece: componentes, useAuth e api.js no client; middlewares e lib no server.
6. Ligar um módulo novo é criar a pasta e acrescentar uma linha em cada modules.js; nada mais muda no núcleo.
7. A vermelho está o que o módulo nunca faz.

### 4.3 O que o núcleo oferece aos módulos

Os módulos só importam do núcleo o que consta da Tabela 2. Tudo o resto é interno ao núcleo e pode mudar sem aviso.

**Tabela 2 — Importações que o núcleo oferece aos módulos**

| Lado | Importação | Para quê |
|---|---|---|
| client | `@core/components` | Button, Input, Select, Card, Modal, Spinner, EmptyState, ModuleCard |
| client | `@core/auth` | useAuth (utilizador e papel) e ProtectedRoute |
| client | `@core/lib/api.js` | Pedidos à API com o cookie de sessão e erros normalizados |
| client | `@core/lib/format.js` | Datas, moeda (CVE) e textos |
| server | `#core/middleware` | requireAuth, requireRole, requireOwner, validate e upload |
| server | `#core/lib/AppError.js` | Erros com código HTTP e mensagem |
| server | `#core/lib/search.js` | Pesquisa com filtros e paginação (RF-N08) |
| server | `#core/lib/email` | Envio de emails pelo EmailGateway |
| server | `#core/lib/automation.js` | Envio de eventos para o n8n |
| server | `#core/users/users.service.js` | Leitura do perfil público de um utilizador (nunca escrita) |
| server | `#core/files/files.service.js` | Carregar e obter ficheiros, como CV e fotografias |

*Nota.* `@core` é um alias do Vite e `#core` é uma importação interna do Node (campo `imports` do `package.json`). Ambos evitam caminhos como `../../../core` e facilitam as regras do ESLint.

### 4.4 Regras de fronteira

- Um módulo nunca importa de outro módulo. Se Alojamento e Estágios precisarem do mesmo componente ou função, ele passa para o núcleo.
- Um módulo nunca importa `user.model.js`. Para mostrar o nome de um utilizador, guarda o `_id` e usa `populate` com o nome do modelo, ou chama o `users.service.js` do núcleo.
- Se falta algo no núcleo, abre-se uma issue `pedido-nucleo` (Parte 1). Enquanto não chega, o módulo pode criar uma versão provisória dentro da sua pasta, sem copiar código do núcleo, e substituí-la depois.
- Alterar o contrato (a forma do `index.js` ou a lista da Tabela 2) exige a aprovação do líder do núcleo e dos dois TechLeads, porque afeta todos os módulos.

O ESLint transforma as duas primeiras regras em erros, que o CI apanha antes do merge. O excerto seguinte é do server; o client usa a mesma regra com os caminhos de `src/modules`.

**Listagem 4 — Fronteiras entre módulos no ESLint**

```javascript
// server/eslint.config.js  (excerto; só o TechLead altera)
const fronteira = (modulo, outro) => ({
  files: [`src/modules/${modulo}/**`],
  rules: {
    'no-restricted-imports': ['error', { patterns: [
      { group: [`**/modules/${outro}/**`], message: 'Não importes de outro módulo.' },
      { group: ['#core/users/user.model.js', '**/core/users/user.model.js'],
        message: 'Usa o users.service do núcleo; os módulos não escrevem em users.' },
    ] }],
  },
});

export default [
  // ... configuração base ...
  fronteira('alojamento', 'estagios'),
  fronteira('estagios', 'alojamento'),
];
```

## 5. Pasta client

O frontend é uma aplicação React criada com Vite. A Tabela 3 mostra a árvore completa da pasta `client`.

**Tabela 3 — Pasta client**

```plaintext
client/
├── index.html                Página base do Vite  (Núcleo)
├── package.json              Dependências e scripts  (TechLeads)
├── vite.config.js            Alias @core e proxy /api para a API local  (TechLeads)
├── eslint.config.js          Regras de código e fronteiras entre módulos  (TechLeads)
├── .env.example              Variáveis públicas (VITE_…), sem segredos  (DevOps)
├── public/                   Logótipo, favicon e icons/<módulo>.svg  (WebDesign)
└── src/
    ├── main.jsx              Arranque: React, Router e TanStack Query  (Núcleo)
    ├── App.jsx               Rotas do núcleo e dos módulos  (Núcleo)
    ├── modules.js            Lista dos módulos ativos  (Núcleo)
    ├── index.css             Tailwind e tema (cores, letra, espaços)  (Núcleo e WebDesign)
    ├── core/                 NÚCLEO
    │   ├── components/       Button, Input, Card, Modal, ModuleCard…  (Núcleo)
    │   ├── layouts/          AppLayout: cabeçalho, menu e rodapé  (Núcleo)
    │   ├── auth/             AuthProvider, useAuth, ProtectedRoute  (Núcleo)
    │   ├── pages/            Home, Login, Register, Profile, NotFound…  (Núcleo)
    │   ├── hooks/            Hooks genéricos, como useDebounce  (Núcleo)
    │   └── lib/              api.js, queryClient.js, format.js, roles.js  (Núcleo)
    └── modules/
        ├── alojamento/       GRUPO A
        │   ├── index.js      Contrato do módulo (secção 4.1)  (Grupo A)
        │   ├── pages/        Uma página por ecrã  (Grupo A)
        │   ├── components/   Componentes só deste módulo  (Grupo A)
        │   ├── services/     Chamadas à API do módulo  (Grupo A)
        │   └── hooks/        Hooks TanStack Query, como useOfertas  (Grupo A)
        └── estagios/         GRUPO B, com a mesma estrutura
```

### 5.1 Regras do client

- Uma página por ecrã, em `pages/`, com o sufixo `Page`. Um componente usado só por um módulo fica nos `components/` desse módulo; se dois módulos precisarem dele, sobe para o núcleo por `pedido-nucleo`.
- Os pedidos HTTP ficam em `services/` e usam sempre o `api.js` do núcleo. As páginas não chamam `fetch` diretamente.
- Os dados do servidor passam por hooks do TanStack Query em `hooks/`, para que o carregamento e os erros sejam tratados da mesma forma em toda a aplicação.
- Os estilos usam só classes Tailwind e o tema do núcleo. Não há ficheiros CSS dentro dos módulos.
- Em desenvolvimento, o `vite.config.js` reencaminha `/api` para a API local (porta 4000). O browser vê sempre um só domínio, tal como em produção, e o cookie de sessão funciona sem configurar CORS.
- Na Fase 0 e na Fase 1, a página de cada módulo é a `UnderConstructionPage` do núcleo, que mostra «em construção», como pede o critério de fim da Fase 1.

## 6. Pasta server

A API é uma aplicação Express. No núcleo, cada área é uma pasta com poucos ficheiros, com o nome da camada no nome do ficheiro (`auth.service.js`). Nos módulos, que crescem mais, cada camada tem a sua pasta, como a Parte 1 definiu. A Tabela 4 mostra a árvore completa.

**Tabela 4 — Pasta server**

```plaintext
server/
├── package.json               Dependências, scripts e imports #core/*  (TechLeads)
├── eslint.config.js           Regras de código e fronteiras entre módulos  (TechLeads)
├── .env.example               Lista das variáveis, sem valores reais  (DevOps)
└── src/
    ├── server.js              Liga à base de dados e arranca  (Núcleo)
    ├── app.js                 Middlewares globais, /api/health e montagem  (Núcleo)
    ├── modules.js             Lista dos módulos montados  (Núcleo)
    ├── config/
    │   ├── env.js             Lê e valida as variáveis com Zod  (Núcleo)
    │   └── db.js              Ligação ao MongoDB Atlas  (Núcleo)
    ├── core/                  NÚCLEO
    │   ├── auth/              Registo, login, logout e recuperação  (Núcleo)
    │   ├── users/             Modelo users e perfil (/api/me)  (Núcleo)
    │   ├── files/             Ficheiros e Cloudinary  (Núcleo)
    │   ├── audit/             Registos de auditoria  (Núcleo)
    │   ├── admin/             Contas e verificações (Fase 3)  (Núcleo)
    │   ├── reports/           Denúncias (Fase 3)  (Núcleo)
    │   ├── notifications/     Notificações (Fase 3)  (Núcleo)
    │   ├── middleware/        requireAuth, requireRole, requireOwner, validate…  (Núcleo)
    │   ├── lib/               AppError, search, email, automation  (Núcleo)
    │   └── tests/             Testes do núcleo  (Núcleo)
    └── modules/
        ├── alojamento/        GRUPO A
        │   ├── index.js       Prefixo e router (secção 4.2)  (Grupo A)
        │   ├── models/        Modelos Mongoose (coleções alojamento_…)  (Grupo A)
        │   ├── schemas/       Esquemas Zod dos pedidos  (Grupo A)
        │   ├── routes/        Caminhos e middlewares  (Grupo A)
        │   ├── controllers/   Recebem o pedido e respondem  (Grupo A)
        │   ├── services/      Regras e acesso aos modelos  (Grupo A)
        │   └── tests/         Testes da API do módulo  (Grupo A)
        └── estagios/          GRUPO B, com a mesma estrutura
```

*Nota.* Em relação à Parte 1, foram acrescentadas as pastas config/, audit/, notifications/, tests/ do núcleo e schemas/ dos módulos.

A Figura 3 segue um pedido a uma rota de módulo e mostra a pasta de cada passo. A ordem dos middlewares é a mesma da Figura 9 da modelação do núcleo.

**Figura 3 — Em que pasta fica cada camada do servidor**

![Figura 3 — Em que pasta fica cada camada do servidor](imagens/g3.png)

**Descrição do fluxo**

1. O pedido entra pelo **app.js**, que aplica os middlewares globais e encaminha /api/alojamento para o router do módulo.
2. O ficheiro de **routes/** declara o caminho e a lista de middlewares da rota.
3. Os middlewares do núcleo verificam a sessão, o papel e os dados; o **validate** usa o esquema Zod da pasta **schemas/**.
4. O **controller** só trata do HTTP: lê o pedido, chama o serviço e devolve a resposta.
5. O **serviço** tem as regras do módulo e usa os helpers do núcleo, como a pesquisa paginada.
6. O **modelo** é o único que fala com o MongoDB, numa coleção com o prefixo do módulo.
7. Um erro lançado com **AppError** segue para o errorHandler do núcleo, que responde sempre no mesmo formato.

### 6.1 O que vai em cada pasta de um módulo

**Tabela 5 — Conteúdo de cada pasta de um módulo no server**

| Pasta | Contém | Não contém |
|---|---|---|
| `models/` | Esquemas Mongoose, índices e o nome da coleção com o prefixo do módulo | Regras de negócio |
| `schemas/` | Esquemas Zod do corpo, dos parâmetros e da query | Acesso à base de dados |
| `routes/` | Método, caminho e lista de middlewares de cada rota | Lógica: só liga as peças |
| `controllers/` | Leitura do pedido, chamada ao serviço e resposta HTTP | Consultas Mongoose |
| `services/` | Regras do módulo, consultas aos modelos e chamadas ao núcleo | Os objetos req e res do Express |
| `tests/` | Testes da API do módulo, com dados de teste | Dados reais ou ligações à base de produção |
| `index.js` | Prefixo e router do módulo | Mais nada |

Cada modelo de módulo indica a coleção explicitamente e leva o prefixo também no nome do modelo, porque o Mongoose não aceita dois modelos com o mesmo nome e os dois módulos podem querer, por exemplo, um «Favorito»: `mongoose.model('AlojamentoOferta', ofertaSchema, 'alojamento_ofertas')`.

**Listagem 5 — Rota de um módulo com os middlewares do núcleo**

```javascript
// server/src/modules/alojamento/routes/oferta.routes.js
import { Router } from 'express';
import { requireAuth, requireRole, requireOwner, validate } from '#core/middleware/index.js';
import { listarQuery, criarBody, idParams } from '../schemas/oferta.schemas.js';
import * as ctrl from '../controllers/oferta.controller.js';
import Oferta from '../models/oferta.model.js';

const r = Router();
r.get('/', validate({ query: listarQuery }), ctrl.listar);                 // pública
r.get('/:id', validate({ params: idParams }), ctrl.obter);                 // pública, sem contactos
r.post('/', requireAuth, requireRole('PROPRIETARIO'), validate({ body: criarBody }), ctrl.criar);
r.delete('/:id', requireAuth, requireOwner(Oferta, 'proprietarioId'), ctrl.remover);
export default r;
```

### 6.2 Da modelação para os ficheiros

A Tabela 6 indica em que ficheiro fica cada elemento da modelação do núcleo. Os números da última coluna são as figuras do documento de modelação (Baptista, 2026a).

**Tabela 6 — Correspondência entre a modelação do núcleo e os ficheiros do server**

| Elemento na modelação | Ficheiro em server/src/core | Figuras |
|---|---|---|
| Utilizador · UserModel | `users/user.model.js` | 5, 10, 13 |
| PerfilController · UtilizadorService | `users/users.controller.js` · `users.service.js` | 11 |
| AuthController · AuthService | `auth/auth.controller.js` · `auth.service.js` | 10, 16, 17 |
| TokenRecuperacao · PasswordResetTokenModel | `auth/passwordResetToken.model.js` | 5, 10, 13, 19 |
| Ficheiro · FileModel · FicheiroService | `files/file.model.js` · `files.service.js` | 6, 11, 14, 20, 21 |
| ArmazenamentoGateway · CloudinaryStorage | `files/storage/index.js` · `cloudinary.js` | 11 |
| EmailGateway · BrevoEmail | `lib/email/index.js` · `brevo.js` | 10 |
| RegistoAuditoria · AuditoriaService | `audit/auditLog.model.js` · `audit.service.js` | 7, 12, 14 |
| Verificacao · VerificacaoService · AdminController | `admin/verification.model.js` · `verification.service.js` · `admin.controller.js` | 6, 12, 13, 22, 23 |
| Denuncia (Fase 3) | `reports/report.model.js` | 7, 15 |
| Notificacao (Fase 3) | `notifications/notification.model.js` | 7, 15 |
| LimiteTentativas | `middleware/rateLimit.js` (loginLimiter) | 9 |
| Validar | `middleware/validate.js` | 9 |
| Autenticar | `middleware/requireAuth.js` | 9, 18 |
| exigirPapel | `middleware/requireRole.js` | 9, 18 |
| exigirDono | `middleware/requireOwner.js` | 9 |
| PerfilEstudante · PerfilEmpresa | Ficam no módulo Estágios: `modules/estagios/models/` | 8 |

*Nota.* Os nomes das classes vêm da modelação, em português; os ficheiros seguem as convenções da secção 11.

## 7. Pasta .github

A pasta `.github` guarda as regras que o GitHub aplica sozinho. É editada pelo Gestor e pelo DevOps.

**Tabela 7 — Pasta .github**

```plaintext
.github/
├── CODEOWNERS                 Quem tem de aprovar cada pasta (secção 12)  (Gestor)
├── pull_request_template.md   Lista de verificação de cada PR  (Gestor e QA)
├── ISSUE_TEMPLATE/
│   ├── tarefa.yml             Nova tarefa  (Gestor)
│   ├── bug.yml                Erro encontrado nos testes  (QA)
│   └── pedido-nucleo.yml      Pedido de um módulo ao núcleo  (Gestor)
└── workflows/
    └── ci.yml                 Lint, testes e build em cada PR  (DevOps)
```

Os três modelos de issue correspondem aos três tipos de pedido da Parte 1: tarefa, erro encontrado pelo QA e pedido ao núcleo. O modelo `pedido-nucleo` pergunta o módulo, o que falta e para quando, e aplica a etiqueta com o mesmo nome. O `ci.yml` corre em cada PR e em cada push para a `dev` e para a `main`: instala, faz lint, corre os testes e constrói o client e o server. O conteúdo completo está no documento de n8n e DevOps (Baptista, 2026b).

**Listagem 6 — Modelo de pull request**

```markdown
<!-- .github/pull_request_template.md -->
## O que muda
Fecha #<número da issue>

## Como testar
1.

## Verificação
- [ ] Só alterei ficheiros da minha pasta (ou pedi revisão ao núcleo)
- [ ] O PR tem até cerca de 300 linhas
- [ ] Testei no browser e/ou com a coleção Bruno
- [ ] Sem segredos, console.log esquecidos ou código comentado
- [ ] Atualizei docs/api se criei ou mudei uma rota
- [ ] Acrescentei a variável ao .env.example, se criei uma
```

## 8. Pasta docs

**Tabela 8 — Pasta docs**

```plaintext
docs/
├── guiao/              Partes 1 e 2 deste guião  (Gestor)
├── api/
│   ├── nucleo.md       Rotas do núcleo  (Núcleo)
│   ├── alojamento.md   Rotas do Alojamento  (Grupo A)
│   ├── estagios.md     Rotas dos Estágios  (Grupo B)
│   └── colecoes/       Coleções Bruno, uma pasta por módulo  (cada grupo)
├── decisoes/           Uma decisão por ficheiro: 0001-….md  (Gestor)
├── modelacao/          Diagramas draw.io e PDF, uma pasta por módulo  (cada grupo)
├── qa/                 Plano de testes, checklists e relatórios  (QA)
└── devops/             Publicação, variáveis e n8n  (DevOps)
```

Cada rota é documentada em `docs/api/<módulo>.md` com o método, o caminho, o papel exigido, o corpo, as respostas e os erros. As coleções Bruno ficam ao lado, em `docs/api/colecoes`; como são ficheiros de texto, entram nos PR como qualquer código.

Cada decisão importante fica num ficheiro curto em `docs/decisoes`, numerado e nunca apagado, com o contexto, a decisão, as alternativas e as consequências. As primeiras podem ser as desta parte: frontend no Render (0001), n8n (0002) e estrutura de pastas (0003). A modelação do núcleo já feita entra em `docs/modelacao/nucleo`.

## 9. Pasta automation

**Tabela 9 — Pasta automation**

```plaintext
automation/
└── n8n/
    ├── docker-compose.yml   Arranque do n8n e da sua base de dados  (DevOps)
    ├── .env.example         Variáveis do n8n, sem valores reais  (DevOps)
    ├── workflows/           Um JSON exportado por workflow: AUT01-….json  (DevOps)
    └── README.md            Como importar, ativar e testar os workflows  (DevOps)
```

O n8n não é publicado pelo `render.yaml`: corre no servidor escolhido no documento de n8n e DevOps (Baptista, 2026b). No repositório ficam só a configuração e os workflows exportados em JSON, um ficheiro por workflow com o código AUT no nome, para haver histórico e revisão. As credenciais ficam guardadas no n8n; o JSON exportado refere apenas o nome de cada credencial.

A API só fala com o n8n por um ponto, `#core/lib/automation.js`, que envia eventos para um webhook com um segredo partilhado (`N8N_WEBHOOK_SECRET`). Os módulos chamam essa função com o nome do evento, por exemplo `estagios.candidatura.criada`, e nunca escrevem o URL do n8n. Se o n8n estiver em baixo, a função regista o erro e a API continua a responder normalmente.

## 10. Publicação e variáveis de ambiente

O ficheiro `render.yaml`, na raiz, descreve os dois serviços no Render: o `gp4ano-api`, um web service Node que corre a pasta `server`, e o `gp4ano-web`, um static site que publica a pasta `client/dist`. A Figura 4 mostra o caminho desde o merge até ao browser.

**Figura 4 — Publicação no Render e serviços externos**

![Figura 4 — Publicação no Render e serviços externos](imagens/g4.png)

**Descrição do fluxo**

1. Cada push e cada PR correm o CI (**ci.yml**): lint, testes e build do client e do server.
2. Quando a main recebe um merge e o CI fica verde, o Render publica os dois serviços do **render.yaml**.
3. O **gp4ano-web** serve o React já construído e devolve index.html para as rotas do React.
4. Os pedidos **/api/*** são reescritos para o **gp4ano-api**: o browser vê um só domínio e o cookie de sessão funciona.
5. A API guarda os dados no Atlas, os ficheiros no Cloudinary e envia emails pelo Brevo ou pelo Resend.
6. Os eventos que pedem automação seguem para webhooks do n8n através de **#core/lib/automation.js**.
7. Os segredos ficam nas variáveis do Render e do n8n, nunca no Git.

**Listagem 7 — Blueprint do Render**

```yaml
# render.yaml  (DevOps)
# Os nomes levam o prefixo gp4ano porque plataforma-api.onrender.com já pertence a outro serviço do Render.
services:
  - type: web
    name: gp4ano-api
    runtime: node
    plan: free
    branch: main
    rootDir: server
    buildCommand: npm ci
    startCommand: npm start
    healthCheckPath: /api/health
    autoDeployTrigger: checksPass
    envVars:
      - key: NODE_ENV
        value: production
      # A mesma versão do .nvmrc e do CI (sem isto o Render usa a versão mais recente).
      - key: NODE_VERSION
        value: '22'
      - key: JWT_SECRET
        generateValue: true
      - key: JWT_EXPIRES_IN
        value: 8h
      - key: MONGODB_URI
        sync: false
      # Endereço público do site; não é segredo. Corrigir se o Render acrescentar um sufixo ao nome.
      - key: CLIENT_URL
        value: https://gp4ano-web.onrender.com
      - key: CLOUDINARY_CLOUD_NAME
        sync: false
      - key: CLOUDINARY_API_KEY
        sync: false
      - key: CLOUDINARY_API_SECRET
        sync: false
      - key: EMAIL_API_KEY
        sync: false
      - key: EMAIL_FROM
        sync: false
      - key: N8N_WEBHOOK_URL
        sync: false
      - key: N8N_WEBHOOK_SECRET
        sync: false

  - type: web
    name: gp4ano-web
    runtime: static
    branch: main
    rootDir: client
    buildCommand: npm ci && npm run build
    staticPublishPath: dist
    autoDeployTrigger: checksPass
    envVars:
      - key: NODE_VERSION
        value: '22'
    routes:
      # A ordem conta: /api/* tem de vir antes de /*.
      # Confirmar no painel do Render o endereço real da API e corrigir aqui.
      - type: rewrite
        source: /api/*
        destination: https://gp4ano-api.onrender.com/api/*
      - type: rewrite
        source: /*
        destination: /index.html
```

*Nota.* Campos conforme a referência do Blueprint do Render (Render, s.d.-a).

- A ordem das regras conta: o Render aplica a primeira que corresponde, por isso `/api/*` vem antes de `/*`. As regras também não se aplicam a caminhos onde existe um ficheiro, como `/assets/…`, que é servido diretamente (Render, s.d.-b).
- O destino tem de ser o endereço público da API. O Render pode acrescentar um sufixo ao nome do serviço; o DevOps confirma o endereço real no painel e corrige a regra e o `CLIENT_URL`. O nome `plataforma-api` não serve porque `plataforma-api.onrender.com` já pertence a outro serviço; os passos estão em `docs/devops/render.md`.
- A reescrita é o que mantém o cookie de sessão a funcionar. O domínio `onrender.com` está na Public Suffix List, por isso dois serviços em subdomínios diferentes contam como sites diferentes para o browser (Render Community, s.d.). Na Fase 0 testa-se o login no site publicado; se o cookie não ficar guardado, a alternativa é um domínio próprio comum aos dois serviços.
- `autoDeployTrigger: checksPass` faz o Render esperar pelo CI verde antes de publicar. `sync: false` obriga a preencher o valor no painel e `generateValue` cria o `JWT_SECRET` automaticamente (Render, s.d.-a).
- No plano gratuito a API adormece quando não é usada; deve ser aberta alguns minutos antes da apresentação (Parte 1).

### 10.1 Variáveis de ambiente

**Tabela 10 — Variáveis de ambiente**

| Variável | Onde | Para quê | Segredo |
|---|---|---|---|
| `NODE_ENV` | server | production no Render, development em casa | Não |
| `PORT` | server | Porta local (o Render define a sua) | Não |
| `MONGODB_URI` | server | Ligação ao Atlas; uma base por ambiente | Sim |
| `JWT_SECRET` | server | Assinar a sessão; o Render gera o valor | Sim |
| `JWT_EXPIRES_IN` | server | Duração da sessão (8 h, a confirmar) | Não |
| `CLIENT_URL` | server | Endereço do site, para as ligações nos emails | Não |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | server | Ficheiros | Sim (API_SECRET) |
| `EMAIL_PROVIDER`, `EMAIL_API_KEY`, `EMAIL_FROM` | server | Emails pelo Brevo ou pelo Resend | Sim (API_KEY) |
| `N8N_WEBHOOK_URL`, `N8N_WEBHOOK_SECRET` | server | Enviar eventos ao n8n | Sim (SECRET) |
| `VITE_APP_NOME` | client | Nome mostrado no site | Nunca: tudo o que é VITE_ é público |
| Variáveis do n8n | automation/n8n | Ver o documento de n8n e DevOps | Sim |

O `.env` real nunca vai para o Git, porque o `.gitignore` o exclui. O `.env.example` vai, sem valores reais, e é atualizado no mesmo PR que acrescenta uma variável. O `config/env.js` valida as variáveis no arranque com Zod: se faltar alguma, a API não arranca e diz qual é.

**Listagem 8 — Exemplo de ficheiro de ambiente do server**

```bash
# server/.env.example — copiar para .env e preencher. O .env nunca vai para o Git.
NODE_ENV=development
PORT=4000
MONGODB_URI=
JWT_SECRET=
JWT_EXPIRES_IN=8h
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
EMAIL_PROVIDER=brevo
EMAIL_API_KEY=
EMAIL_FROM=
N8N_WEBHOOK_URL=
N8N_WEBHOOK_SECRET=
```

## 11. Convenções de nomes

Regra da língua: as pastas técnicas e o código do núcleo usam os nomes em inglês já fixados na Parte 1 (`core`, `components`, `users`, `requireAuth`). O vocabulário de cada módulo fica em português, sem acentos nem espaços (`alojamento`, `oferta`, `estagios`, `candidatura`). Os textos que o utilizador vê estão sempre em português, com acentos.

**Tabela 11 — Convenções de nomes**

| Elemento | Regra | Exemplo |
|---|---|---|
| Pastas técnicas | Inglês, minúsculas, como na Parte 1 | `components`, `services`, `models` |
| Pastas de módulo | Nome do módulo, minúsculas, sem acentos | `alojamento`, `estagios` |
| Componentes e páginas | PascalCase em .jsx; as páginas terminam em Page | `OfertaCard.jsx`, `OfertasPage.jsx` |
| Hooks | Começam por use | `useOfertas.js` |
| Serviços do client | Recurso no plural | `services/ofertas.js` |
| Ficheiros do server | <entidade>.<camada>.js | `oferta.model.js`, `oferta.routes.js` |
| Modelos Mongoose | Prefixo do módulo no nome e coleção explícita | `AlojamentoOferta` → `alojamento_ofertas` |
| Coleções do núcleo | Inglês, plural, sem prefixo (modelação) | `users`, `files`, `audit_logs` |
| Rotas da API | /api/<módulo>/<recurso no plural>, minúsculas, com hífen | `/api/estagios/vagas/:id/candidaturas` |
| Rotas do React | /<módulo>/…; núcleo em português | `/alojamento/ofertas/:id`, `/registo` |
| Variáveis de ambiente | MAIÚSCULAS com sublinhado; no client, VITE_ | `MONGODB_URI`, `VITE_APP_NOME` |
| Eventos para o n8n | <módulo>.<entidade>.<ação no particípio> | `estagios.candidatura.criada` |
| Funções e variáveis | camelCase; verbos nas funções | `listarOfertas`, `totalPaginas` |
| Testes | <entidade>.test.js na pasta tests/ | `oferta.test.js` |
| Branches | <tipo>/<n.º da issue>-<descrição> | `feat/42-listar-ofertas` |
| Commits | <tipo>(<âmbito>): <resumo> | `feat(alojamento): listar ofertas (#42)` |
| Etiquetas das issues | Módulo, tipo e fase | `modulo:estagios`, `pedido-nucleo`, `bug`, `qa` |

*Nota.* Tipos de branch e de commit: feat, fix, docs, test, refactor, chore e ci. Âmbitos: nucleo, alojamento, estagios, devops e docs.

## 12. Quem aprova o quê

A Tabela 12 junta, numa só vista, quem aprova alterações em cada caminho. O ficheiro `CODEOWNERS` aplica-a: quando um PR toca num caminho, o GitHub pede a revisão do dono e, com a proteção da branch, não deixa fazer merge sem ela.

**Tabela 12 — Quem aprova alterações em cada caminho**

| Caminho | Aprova | Observação |
|---|---|---|
| Tudo o que não tem dono abaixo | Gestor | Regra por defeito |
| `client/src/core/`, `server/src/core/`, `server/src/config/` | Equipa do núcleo | Líder do núcleo faz o merge |
| `App.jsx`, `main.jsx`, os dois `modules.js`, `app.js`, `server.js` | Equipa do núcleo | Mudar o contrato pede também os dois TechLeads (secção 4.4) |
| `…/modules/alojamento/`, `docs/api/alojamento.md`, coleções e modelação do Alojamento | TechLead A |  |
| `…/modules/estagios/`, `docs/api/estagios.md`, coleções e modelação dos Estágios | TechLead B |  |
| `package.json`, `eslint.config.js`, `vite.config.js`, `.nvmrc`, `.prettierrc` | TechLeads | Só o TechLead instala dependências (Parte 1) |
| `.github/workflows/`, `render.yaml`, `automation/`, `docs/devops/`, `.env.example` | DevOps | Gestor como reserva |
| `docs/qa/`, `ISSUE_TEMPLATE/bug.yml` | QA | Suplente de QA como reserva |
| `.github/CODEOWNERS`, `docs/guiao/`, `docs/decisoes/` | Gestor |  |

**Listagem 9 — Ficheiro CODEOWNERS**

```plaintext
# .github/CODEOWNERS  — a última regra que corresponde é a que conta.
# Substituir @ORG/… pelas equipas da organização (ou por @utilizador, sem organização).
*                                   @ORG/gestao

/client/src/core/                   @ORG/nucleo
/server/src/core/                   @ORG/nucleo
/server/src/config/                 @ORG/nucleo
/client/src/App.jsx                 @ORG/nucleo
/client/src/main.jsx                @ORG/nucleo
/client/src/modules.js              @ORG/nucleo
/server/src/modules.js              @ORG/nucleo
/server/src/app.js                  @ORG/nucleo
/server/src/server.js               @ORG/nucleo

/client/src/modules/alojamento/     @ORG/alojamento
/server/src/modules/alojamento/     @ORG/alojamento
/docs/api/alojamento.md             @ORG/alojamento
/docs/api/colecoes/alojamento/      @ORG/alojamento
/docs/modelacao/alojamento/         @ORG/alojamento

/client/src/modules/estagios/       @ORG/estagios
/server/src/modules/estagios/       @ORG/estagios
/docs/api/estagios.md               @ORG/estagios
/docs/api/colecoes/estagios/        @ORG/estagios
/docs/modelacao/estagios/           @ORG/estagios

package.json                        @ORG/techleads
eslint.config.js                    @ORG/techleads
/client/vite.config.js              @ORG/techleads
/.nvmrc                             @ORG/techleads
/.prettierrc                        @ORG/techleads

/.github/workflows/                 @ORG/devops
/render.yaml                        @ORG/devops
/automation/                        @ORG/devops
/docs/devops/                       @ORG/devops
.env.example                        @ORG/devops
/docs/qa/                           @ORG/qa
/.github/ISSUE_TEMPLATE/bug.yml     @ORG/qa

/.github/CODEOWNERS                 @ORG/gestao
/docs/guiao/                        @ORG/gestao
/docs/decisoes/                     @ORG/gestao
```

Três pormenores do GitHub que mudam a forma de usar este ficheiro (GitHub, s.d.-a, s.d.-b):

- **A última regra ganha.** Por isso, as regras gerais vêm primeiro e as específicas depois.
- **Basta um dono aprovar.** Quando um caminho tem vários donos, a aprovação de qualquer um deles chega. A regra de que o contrato precisa dos dois TechLeads (secção 4.4) é, por isso, uma regra da equipa e não do GitHub.
- **Plano e permissões.** Os donos precisam de permissão de escrita no repositório. A proteção de branches e os code owners são gratuitos em repositórios públicos; num repositório privado exigem GitHub Pro ou Team, que estudantes e docentes podem obter através do GitHub Education. Esta escolha está na secção 15.

## 13. Exemplo completo: listar ofertas de alojamento

Para ver as regras em conjunto, segue-se uma tarefa típica do Grupo A na Fase 2: a issue 42, «Listar ofertas com filtros». O elemento cria a branch `feat/42-listar-ofertas` a partir da `dev` e cria ou altera apenas os ficheiros da Tabela 13.

**Tabela 13 — Ficheiros tocados pela tarefa «Listar ofertas com filtros»**

| Ficheiro | O que contém |
|---|---|
| `server/src/modules/alojamento/models/oferta.model.js` | Modelo AlojamentoOferta, coleção alojamento_ofertas e índices dos filtros |
| `…/alojamento/schemas/oferta.schemas.js` | listarQuery: zona, tipo, preço máximo e página |
| `…/alojamento/services/oferta.service.js` | listar(filtros), que usa #core/lib/search.js e esconde os contactos ao visitante |
| `…/alojamento/controllers/oferta.controller.js` | listar(req, res): chama o serviço e responde 200 |
| `…/alojamento/routes/oferta.routes.js` | GET / com validate({ query: listarQuery }) |
| `…/alojamento/tests/oferta.test.js` | Testa filtros, paginação e que o visitante não vê contactos |
| `client/src/modules/alojamento/services/ofertas.js` | getOfertas(filtros) com o api.js do núcleo |
| `…/alojamento/hooks/useOfertas.js` | useQuery com a chave ['alojamento', 'ofertas', filtros] |
| `…/alojamento/components/FiltrosOfertas.jsx`, `OfertaCard.jsx` | Formulário de filtros e cartão de cada oferta |
| `…/alojamento/pages/OfertasPage.jsx` | Página que junta os filtros e a lista |
| `docs/api/alojamento.md`, `docs/api/colecoes/alojamento/listar-ofertas.bru` | Documentação e pedido de teste da rota |

O PR só toca em caminhos do Grupo A, por isso basta a aprovação do TechLead A, e o CI confirma o lint, os testes e o build. O `index.js` do módulo não muda, porque a rota de listagem já existia desde a Fase 0. Se o grupo precisasse de um componente novo no núcleo, por exemplo um seletor de intervalo de preços, abriria antes uma issue `pedido-nucleo`.

## 14. Lista de verificação da Fase 0

Antes de a equipa do núcleo começar a Fase 1, o Gestor, os TechLeads e o DevOps confirmam:

1. Repositório `plataforma-estudante` criado, com a visibilidade decidida (secção 15) e as branches `main` e `dev`.
2. As duas branches protegidas: PR obrigatório, uma aprovação, aprovação do dono do código, CI verde e sem `force push`.
3. Árvore completa criada, com `.gitkeep` nas pastas vazias.
4. Os dois módulos vazios ligados: `index.js` com a página «em construção» e uma linha em cada `modules.js`.
5. CODEOWNERS, modelos de issue e de PR e `ci.yml` no repositório; etiquetas criadas no GitHub.
6. `.env.example` completos no server, no client e em `automation/n8n`; README com o arranque local.
7. Blueprint criado no Render a partir do `render.yaml`, variáveis preenchidas e endereço da API confirmado na regra de reescrita.
8. Teste no site publicado: `/api/health` responde e o cookie de sessão fica guardado depois do login.
9. Decisões 0001 a 0003 registadas em `docs/decisoes` e esta Parte 2 copiada para `docs/guiao`.

## 15. Decisões por fechar

**Tabela 14 — Decisões por fechar**

| Questão | Proposta | Quem decide |
|---|---|---|
| Frontend no Netlify (Parte 1) ou no Render (Charter v1.1) | Render, como static site com reescrita de /api/*; atualizar a secção 4 da Parte 1 | Gestor |
| Repositório público ou privado | Público, numa organização: proteção de branches e code owners gratuitos. Privado exige GitHub Pro ou Team (GitHub Education) | Gestor |
| Tarefas no GitHub Projects (Parte 1) ou no ClickUp | Issues de código no GitHub; ClickUp para a gestão do projeto, com o n.º da issue na tarefa | Gestor |
| Responsável pela publicação e pelas variáveis | DevOps (Dalton), com o TechLead B como reserva | Gestor |
| Ferramenta de testes automáticos | Vitest e Supertest no server; testes do client por lista de verificação do QA | TechLeads |
| Testes manuais da API: Postman ou Bruno | Bruno no repositório, por serem ficheiros de texto; quem preferir pode importar no Postman | TechLeads |

## Referências

- Baptista, D. (2026a). *Modelação UML do Núcleo da Plataforma Integrada do Estudante* [Documento interno]. Universidade Técnica do Atlântico.
- Baptista, D. (2026b). *n8n e DevOps no projeto: plano de implementação e checklist* [Documento interno]. Universidade Técnica do Atlântico.
- Equipa GP4ANO. (2026a). *Project Charter: Plataforma Integrada do Estudante* (Versão 1.1) [Documento interno]. Universidade Técnica do Atlântico.
- Equipa GP4ANO. (2026b). *Guião técnico de desenvolvimento* [Página Notion]. Universidade Técnica do Atlântico.
- GitHub. (s.d.-a). *About code owners*. GitHub Docs. https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
- GitHub. (s.d.-b). *GitHub's plans*. GitHub Docs. https://docs.github.com/en/get-started/learning-about-github/githubs-plans
- Render. (s.d.-a). *Blueprint YAML reference*. Render Docs. https://render.com/docs/blueprint-spec
- Render. (s.d.-b). *Static site redirects and rewrites*. Render Docs. https://render.com/docs/redirects-rewrites
- Render Community. (s.d.). *Setting SameSite attribute for cookies from different Render domains*. https://community.render.com/t/setting-samesite-attribute-for-cookies-from-different-render-domains/16868
