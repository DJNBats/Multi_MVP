import { createContext, useContext } from 'react';
import type { Utilizador } from '@core/types';

export interface EstadoSessao {
  utilizador: Utilizador | null;
  aCarregar: boolean;
}

export const AuthContext = createContext<EstadoSessao>({ utilizador: null, aCarregar: false });

export const useAuth = () => useContext(AuthContext);
