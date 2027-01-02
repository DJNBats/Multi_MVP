# API — Núcleo

Prefixo: `/api (auth, me, files, admin)`

Cada rota: método e caminho, papel exigido, corpo, respostas e erros.

| Método | Caminho | Papel | Descrição |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | — | Regista ESTUDANTE, PROPRIETARIO ou EMPRESA (`nome`, `email`, `password`, `papel`, `aceitaTermos`). 201 com o perfil; 400 dados inválidos ou papel ADMINISTRADOR; 409 email já registado. A EMPRESA fica com `validacao: "PENDENTE"`. |
| POST | `/api/auth/login` | — | `email`, `password`. 200 com o perfil e cookie `sessao` httpOnly; 401 credenciais erradas; 403 conta bloqueada ou eliminada; 429 depois de 5 falhas em 15 min. |
| POST | `/api/auth/logout` | — | Apaga o cookie. 204. |
| POST | `/api/auth/forgot` | — | `email`. Responde sempre 200 com a mesma mensagem, exista ou não a conta. Com uma conta ativa, envia por email a ligação `CLIENT_URL/recuperar/nova?token=…`, válida 1 hora e de uso único. 400 email inválido; 429 depois de 5 pedidos em 15 min; 503 em produção sem email configurado. |
| POST | `/api/auth/reset` | — | `token`, `nova` (mínimo 8). 200 «Palavra-passe alterada»; 400 «Ligação inválida ou expirada» (inexistente, já usada ou expirada). Marca o token como usado, anula os outros da conta e termina as sessões abertas antes da mudança. 429 depois de 10 falhas em 15 min. |
| GET | `/api/me` | com sessão | Perfil da conta. A EMPRESA vê também `validacao` (PENDENTE, VERIFICADA, REJEITADA ou EXPIRADA). 401 sem sessão. |
| PATCH | `/api/me` | com sessão | Atualiza `nome`, `telefone`, `ilha`, `concelho`. 400 se tentar mudar papel, estado ou email. |
| DELETE | `/api/me` | com sessão | `password`. Eliminação lógica (estado ELIMINADA) e fim da sessão; 204. 400 password errada. Numa EMPRESA, o pedido de validação pendente passa a EXPIRADA. |
| POST | `/api/files` | com sessão | `multipart/form-data` com `ficheiro` e `finalidade` (FOTO_PERFIL, CV, FOTO_ANUNCIO ou DOCUMENTO). 201 com os metadados (`id`, `finalidade`, `tipo`, `mimeType`, `tamanhoBytes`, `visibilidade`, `criadoEm`). 400 tipo real ou tamanho fora da regra; 503 Cloudinary não configurado. |
| GET | `/api/files/:id` | com sessão | Metadados e `url`. PRIVADO: só o dono e o Administrador, com URL assinada válida 5 minutos; 403 os outros. 404 se não existir. |
| DELETE | `/api/files/:id` | dono ou Administrador | Apaga no Cloudinary e em `files`. 204; 403 os outros; 404 se não existir. |

## Conta de Empresa

- O registo de uma EMPRESA cria um pedido em `verifications` (tipo `VALIDACAO_EMPRESA`, estado `PENDENTE`). A empresa já inicia sessão e edita o perfil base, mas só publica vagas depois de o Administrador a validar (C03).
- Os dados da empresa (NIF, setor, descrição) ficam no `PerfilEmpresa` do módulo Estágios, não no núcleo.
- Para as rotas que só uma empresa validada pode usar: `requireAuth, requireRole('EMPRESA'), requireEmpresaValidada` (403 «Empresa ainda não validada pelo Administrador»).
- A decisão do Administrador (`/api/admin/verifications`) é outra tarefa do núcleo.

## Ficheiros (Cloudinary)

| Finalidade | Tipos aceites | Visibilidade |
| --- | --- | --- |
| FOTO_PERFIL | JPG ou PNG até 2 MB | PUBLICO (uma por conta: a nova substitui a antiga e mantém o `id`) |
| FOTO_ANUNCIO | JPG ou PNG até 2 MB | PUBLICO |
| CV | PDF até 5 MB | PRIVADO |
| DOCUMENTO | PDF até 5 MB ou JPG/PNG até 2 MB | PRIVADO |

- O tipo é confirmado pela assinatura do ficheiro (primeiros bytes), não pelo nome nem pelo tipo que o browser envia.
- O conteúdo fica no Cloudinary (pasta `CLOUDINARY_FOLDER`); em `files` ficam só os metadados e o `publicId`. Os PRIVADO sobem como `authenticated` e só se abrem por URL assinada.
- Nos módulos, usar o serviço do núcleo: `carregar(user, req.file, finalidade)` (com o middleware `upload` na rota), `obterFicheiro(id)` e `urlAcesso(ficheiro)`, de `#core/files/files.service.js`. Guardar só o `id` do ficheiro (ex.: `cvFicheiroId` no PerfilEstudante).
- Quem mais pode abrir um ficheiro PRIVADO (ex.: a empresa que recebeu a candidatura, modelação 5.6) é regra do módulo: verifica a permissão e chama `urlAcesso`.

## Recuperação da palavra-passe (modelação 5.4, NC08)

- O token tem 32 bytes aleatórios. Na base (`password_reset_tokens`) fica só o hash SHA-256, com `expiraEm` (índice TTL, apaga os expirados) e `usadoEm`.
- O frontend lê o `token` do endereço em `/recuperar/nova` e envia-o com a nova palavra-passe para `/api/auth/reset`. Depois do 200, vai para o login.
- O email sai pelo Brevo (`EMAIL_PROVIDER=brevo`) ou pelo Resend (`resend`), com `EMAIL_API_KEY` e `EMAIL_FROM`. Em casa, sem chave, o email aparece na consola da API. Ver `docs/devops/email.md`.
