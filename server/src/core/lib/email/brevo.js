// BrevoEmail: POST /v3/smtp/email com a chave no cabeçalho api-key.
// O Brevo aceita só um tipo de corpo por pedido: vai o HTML.
export function criarBrevoEmail({ apiKey, remetente }) {
  return {
    async enviar({ para, assunto, html }) {
      const resposta = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({
          sender: { email: remetente.email, ...(remetente.nome && { name: remetente.nome }) },
          to: [{ email: para }],
          subject: assunto,
          htmlContent: html,
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!resposta.ok) throw new Error(`O Brevo respondeu ${resposta.status}`);
    },
  };
}
