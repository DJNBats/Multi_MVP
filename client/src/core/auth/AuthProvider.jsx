// Sessão do utilizador. Fase 1 (núcleo): ler GET /api/me e expor entrar/sair.
import { createContext, useContext } from 'react';

const AuthContext = createContext({ utilizador: null, aCarregar: false });

export function AuthProvider({ children }) {
  const valor = { utilizador: null, aCarregar: false };
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
