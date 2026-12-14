// Protege rotas por sessão e papel. Sem sessão → /login; papel errado → acesso negado.
import { Navigate, useLocation } from 'react-router';
import { useAuth } from './AuthProvider.jsx';
import { Spinner } from '@core/components/index.js';
import ForbiddenPage from '@core/pages/ForbiddenPage.jsx';

export function ProtectedRoute({ papeis, children }) {
  const { utilizador, aCarregar } = useAuth();
  const local = useLocation();
  if (aCarregar) return <Spinner />;
  if (!utilizador) return <Navigate to="/login" replace state={{ de: local.pathname }} />;
  if (papeis && !papeis.includes(utilizador.papel)) return <ForbiddenPage />;
  return children;
}
