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

export default function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          {/* Sprint 1 (frontend do núcleo): trocar por LoginPage, RegisterPage, ProfilePage… */}
          <Route path="login" element={<UnderConstructionPage titulo="Entrar" />} />
          <Route path="registo" element={<UnderConstructionPage titulo="Registar" />} />
          <Route path="perfil" element={<UnderConstructionPage titulo="Perfil" />} />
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
