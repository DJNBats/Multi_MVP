# Email — recuperação da palavra-passe

Responsável: DevOps (Dalton). O `POST /api/auth/forgot` envia a ligação de recuperação pelo serviço de email.

## Como fica montado

| Peça | Valor |
| --- | --- |
| Serviço | Brevo, plano gratuito (`EMAIL_PROVIDER=brevo`); o Resend serve de alternativa (`resend`) |
| `EMAIL_API_KEY` | Chave de API do Brevo (não é a chave SMTP) |
| `EMAIL_FROM` | Remetente verificado no Brevo, ex.: `Plataforma Integrada do Estudante <endereco@verificado>` |
| Onde vivem | `server/.env` de quem testa com email a sério e as variáveis da `gp4ano-api` no Render. Nunca no repositório |

## Configurar o Brevo (uma vez)

1. Criar a conta no Brevo e confirmar o endereço que vai enviar (Senders).
2. Em **SMTP & API → API keys**, criar uma chave de API.
3. No Render, na `gp4ano-api`, pôr `EMAIL_API_KEY` e `EMAIL_FROM`. O Render volta a publicar a API.

## Sem chave

- Em casa (`NODE_ENV=development`), o email não sai: aparece na consola da API, com a ligação. Assim dá para testar o fluxo todo.
- Em produção, sem `EMAIL_API_KEY` e `EMAIL_FROM`, o `/api/auth/forgot` responde 503 e a API continua a funcionar.

## Se a chave aparecer num commit, numa captura ou num grupo

Apagar a chave no Brevo, criar outra e atualizar o Render.
