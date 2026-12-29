// ResendEmail: alternativa ao Brevo (EMAIL_PROVIDER=resend). POST /emails com Bearer.
export function criarResendEmail({ apiKey, remetente }) {
  const de = remetente.nome ? `${remetente.nome} <${remetente.email}>` : remetente.email;
  return {
    async enviar({ para, assunto, texto, html }) {
      const resposta = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
        body: JSON.stringify({ from: de, to: [para], subject: assunto, html, text: texto }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!resposta.ok) throw new Error(`O Resend respondeu ${resposta.status}`);
    },
  };
}
