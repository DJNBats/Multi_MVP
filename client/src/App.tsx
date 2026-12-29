// client/src/App.tsx  (NÚCLEO) — rotas do núcleo e dos módulos (guião, secção 4.1).
import { Suspense } from 'react';
import { Routes, Route } from 'react-router';
import modules from './modules';
import { AppLayout } from '@core/layouts/AppLayout';
import { ProtectedRoute } from '@core/auth/ProtectedRoute';
import { Spinner } from '@core/components';
import HomePage from '@core/pages/HomePage';
import UnderConstructionPage from '@core/pages/UnderConstructionPage';
import NotFoundPage from '@core/pages/NotFoundPage';
import { ProfilePage } from '@core/pages/ProfilePage';
import RegisterPage from '@core/pages/RegisterPage';

export default function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="perfil" element={<ProfilePage />} />
        <Route path="registo" element={<RegisterPage />} />
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          {/* Sprint 1 (frontend do núcleo): trocar por LoginPage… */}
          <Route path="login" element={<UnderConstructionPage titulo="Entrar" />} />
          {modules.map((m) => (
            <Route key={m.id} path={m.rota}>
              {m.rotas.map((r) => {
                const Pagina = r.Component;
                const pagina = r.papeis ? (
                  <ProtectedRoute papeis={r.papeis}><Pagina /></ProtectedRoute>
                ) : (
                  <Pagina />
                );
                return r.index ? (
                  <Route key="index" index element={pagina} />
                ) : (
                  <Route key={r.path} path={r.path} element={pagina} />
                );
              })}
            </Route>
          ))}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
