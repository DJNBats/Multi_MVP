// Sessão do utilizador: lê GET /api/me e expõe entrar, registar e sair.
// O JWT fica num cookie httpOnly; o browser envia-o sozinho, o JavaScript nunca o lê.
import { useMemo, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '@core/lib/api';
import type { Utilizador } from '@core/types';
import { AuthContext, type DadosRegisto, type EstadoSessao } from './AuthContext';

const CHAVE_SESSAO = ['sessao'] as const;

async function lerSessao(): Promise<Utilizador | null> {
  try {
    return await api.get<Utilizador>('/me');
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 401) return null;
    throw erro;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { data, isPending } = useQuery({
    queryKey: CHAVE_SESSAO,
    queryFn: lerSessao,
    retry: false,
    staleTime: 5 * 60_000,
  });

  const valor = useMemo<EstadoSessao>(() => {
    const guardar = (utilizador: Utilizador | null) => queryClient.setQueryData(CHAVE_SESSAO, utilizador);

    return {
      utilizador: data ?? null,
      aCarregar: isPending,

      async entrar(email, password) {
        const utilizador = await api.post<Utilizador>('/auth/login', { email, password });
        guardar(utilizador);
        return utilizador;
      },

      // O registo não abre sessão: regista, entra e, se houver telefone, guarda-o no perfil.
      async registar({ telefone, ...dados }: DadosRegisto) {
        await api.post<Utilizador>('/auth/register', dados);
        let utilizador = await api.post<Utilizador>('/auth/login', {
          email: dados.email,
          password: dados.password,
        });
        if (telefone) utilizador = await api.patch<Utilizador>('/me', { telefone });
        guardar(utilizador);
        return utilizador;
      },

      async sair() {
        await api.post('/auth/logout');
        guardar(null);
      },
    };
  }, [data, isPending, queryClient]);

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
