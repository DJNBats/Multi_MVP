// Texto do email de recuperação (pt-PT). O nome vem da conta: escapa-se antes de entrar no HTML.
const escapar = (texto) =>
  String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function mensagemRecuperacao({ para, nome, ligacao }) {
  const assunto = 'Recuperar a palavra-passe — Plataforma Integrada do Estudante';
  const texto = [
    `Olá, ${nome}.`,
    '',
    'Recebemos um pedido para criar uma nova palavra-passe na Plataforma Integrada do Estudante.',
    `Para continuar, abra esta ligação: ${ligacao}`,
    '',
    'A ligação é válida durante 1 hora e só pode ser usada uma vez.',
    'Se não fez este pedido, ignore este email: a palavra-passe atual continua a funcionar.',
  ].join('\n');
  const html = `<p>Olá, ${escapar(nome)}.</p>
<p>Recebemos um pedido para criar uma nova palavra-passe na Plataforma Integrada do Estudante.</p>
<p><a href="${escapar(ligacao)}">Criar uma nova palavra-passe</a></p>
<p>A ligação é válida durante 1 hora e só pode ser usada uma vez.</p>
<p>Se não fez este pedido, ignore este email: a palavra-passe atual continua a funcionar.</p>`;
  return { para, assunto, texto, html };
}
