# API — Núcleo

Prefixo: `/api (auth, me, files, admin)`

Cada rota: método e caminho, papel exigido, corpo, respostas e erros.

| Método | Caminho | Papel | Descrição |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | — | Regista ESTUDANTE, PROPRIETARIO ou EMPRESA (`nome`, `email`, `password`, `papel`, `aceitaTermos`). 201 com o perfil; 400 dados inválidos ou papel ADMINISTRADOR; 409 email já registado. A EMPRESA fica com `validacao: "PENDENTE"`. |
| POST | `/api/auth/login` | — | `email`, `password`. 200 com o perfil e cookie `sessao` httpOnly; 401 credenciais erradas; 403 conta bloqueada ou eliminada; 429 depois de 5 falhas em 15 min. |
| POST | `/api/auth/logout` | — | Apaga o cookie. 204. |
| GET | `/api/me` | com sessão | Perfil da conta. A EMPRESA vê também `validacao` (PENDENTE, VERIFICADA, REJEITADA ou EXPIRADA). 401 sem sessão. |
| PATCH | `/api/me` | com sessão | Atualiza `nome`, `telefone`, `ilha`, `concelho`. 400 se tentar mudar papel, estado ou email. |
| DELETE | `/api/me` | com sessão | `password`. Eliminação lógica (estado ELIMINADA) e fim da sessão; 204. 400 password errada. Numa EMPRESA, o pedido de validação pendente passa a EXPIRADA. |

## Conta de Empresa

- O registo de uma EMPRESA cria um pedido em `verifications` (tipo `VALIDACAO_EMPRESA`, estado `PENDENTE`). A empresa já inicia sessão e edita o perfil base, mas só publica vagas depois de o Administrador a validar (C03).
- Os dados da empresa (NIF, setor, descrição) ficam no `PerfilEmpresa` do módulo Estágios, não no núcleo.
- Para as rotas que só uma empresa validada pode usar: `requireAuth, requireRole('EMPRESA'), requireEmpresaValidada` (403 «Empresa ainda não validada pelo Administrador»).
- A decisão do Administrador (`/api/admin/verifications`) é outra tarefa do núcleo.
