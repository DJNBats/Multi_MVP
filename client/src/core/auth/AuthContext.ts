import { createContext, useContext } from 'react';
import type { PapelRegisto, Utilizador } from '@core/types';

export interface DadosRegisto {
  nome: string;
  email: string;
  password: string;
  papel: PapelRegisto;
  aceitaTermos: true;
  /** Não faz parte do registo: vai a seguir por PATCH /api/me. */
  telefone?: string;
}

export interface EstadoSessao {
  utilizador: Utilizador | null;
  aCarregar: boolean;
  entrar: (email: string, password: string) => Promise<Utilizador>;
  registar: (dados: DadosRegisto) => Promise<Utilizador>;
  sair: () => Promise<void>;
}

export const AuthContext = createContext<EstadoSessao | null>(null);

export function useAuth() {
  const sessao = useContext(AuthContext);
  if (!sessao) throw new Error('useAuth tem de ser usado dentro do AuthProvider');
  return sessao;
}
