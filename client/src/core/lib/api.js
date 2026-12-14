// Pedidos à API com o cookie de sessão e erros normalizados. As páginas nunca chamam fetch diretamente.
export class ApiError extends Error {
  constructor(status, mensagem, detalhes) {
    super(mensagem);
    this.status = status;
    this.detalhes = detalhes;
  }
}

async function pedido(metodo, caminho, corpo) {
  const res = await fetch(`/api${caminho}`, {
    method: metodo,
    credentials: 'include',
    headers: corpo instanceof FormData ? undefined : { 'Content-Type': 'application/json' },
    body: corpo === undefined ? undefined : corpo instanceof FormData ? corpo : JSON.stringify(corpo),
  });
  const dados = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, dados?.erro ?? 'Erro de rede', dados?.detalhes);
  return dados;
}

export const api = {
  get: (c) => pedido('GET', c),
  post: (c, b) => pedido('POST', c, b),
  put: (c, b) => pedido('PUT', c, b),
  patch: (c, b) => pedido('PATCH', c, b),
  delete: (c) => pedido('DELETE', c),
};
