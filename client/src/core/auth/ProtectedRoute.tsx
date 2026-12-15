// Protege rotas por sessão e papel. Sem sessão → /login; papel errado → acesso negado.
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from './AuthContext';
import { Spinner } from '@core/components';
import ForbiddenPage from '@core/pages/ForbiddenPage';
import type { Papel } from '@core/types';

export function ProtectedRoute({ papeis, children }: { papeis?: Papel[]; children: ReactNode }) {
  const { utilizador, aCarregar } = useAuth();
  const local = useLocation();
  if (aCarregar) return <Spinner />;
  if (!utilizador) return <Navigate to="/login" replace state={{ de: local.pathname }} />;
  if (papeis && !papeis.includes(utilizador.papel)) return <ForbiddenPage />;
  return children;
}
