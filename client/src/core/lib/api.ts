// Pedidos à API com o cookie de sessão e erros normalizados. As páginas nunca chamam fetch diretamente.
export class ApiError extends Error {
  status: number;
  detalhes?: unknown;

  constructor(status: number, mensagem: string, detalhes?: unknown) {
    super(mensagem);
    this.status = status;
    this.detalhes = detalhes;
  }
}

type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

async function pedido<T>(metodo: Metodo, caminho: string, corpo?: unknown): Promise<T> {
  const ehFormulario = corpo instanceof FormData;
  const res = await fetch(`/api${caminho}`, {
    method: metodo,
    credentials: 'include',
    headers: ehFormulario || corpo === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: corpo === undefined ? undefined : ehFormulario ? corpo : JSON.stringify(corpo),
  });
  const dados = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, dados?.erro ?? 'Erro de rede', dados?.detalhes);
  return dados as T;
}

/** Mensagem para mostrar ao utilizador a partir de um erro de pedido. */
export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof ApiError) {
    const detalhes = Array.isArray(erro.detalhes) ? (erro.detalhes as { mensagem?: string }[]) : [];
    const primeiro = detalhes.find((d) => d?.mensagem)?.mensagem;
    return primeiro ? `${erro.message}: ${primeiro}` : erro.message;
  }
  // fetch falhou sem resposta: a API está em baixo ou ainda a acordar (plano gratuito do Render).
  return 'Não foi possível contactar o servidor. Tenta de novo daqui a um minuto.';
}

export const api = {
  get: <T>(caminho: string) => pedido<T>('GET', caminho),
  post: <T>(caminho: string, corpo?: unknown) => pedido<T>('POST', caminho, corpo),
  put: <T>(caminho: string, corpo?: unknown) => pedido<T>('PUT', caminho, corpo),
  patch: <T>(caminho: string, corpo?: unknown) => pedido<T>('PATCH', caminho, corpo),
  delete: <T>(caminho: string) => pedido<T>('DELETE', caminho),
};
