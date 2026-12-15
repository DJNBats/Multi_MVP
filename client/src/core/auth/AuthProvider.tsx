// Sessão do utilizador. Fase 1 (núcleo): ler GET /api/me e expor entrar/sair.
import type { ReactNode } from 'react';
import { AuthContext, type EstadoSessao } from './AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const valor: EstadoSessao = { utilizador: null, aCarregar: false };
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
