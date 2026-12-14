// client/src/App.jsx  (NÚCLEO) — rotas do núcleo e dos módulos (guião, secção 4.1).
import { Suspense } from 'react';
import { Routes, Route } from 'react-router';
import modules from './modules.js';
import { AppLayout } from '@core/layouts/AppLayout.jsx';
import { ProtectedRoute } from '@core/auth/ProtectedRoute.jsx';
import { Spinner } from '@core/components/index.js';
import HomePage from '@core/pages/HomePage.jsx';
import UnderConstructionPage from '@core/pages/UnderConstructionPage.jsx';
import NotFoundPage from '@core/pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          {/* Fase 1 (núcleo): trocar por LoginPage, RegisterPage, ProfilePage… */}
          <Route path="login" element={<UnderConstructionPage titulo="Entrar" />} />
          <Route path="registo" element={<UnderConstructionPage titulo="Registar" />} />
          <Route path="perfil" element={<UnderConstructionPage titulo="Perfil" />} />
          {modules.map((m) => (
            <Route key={m.id} path={m.rota}>
              {m.rotas.map((r) => {
                const pagina = <r.Component />;
                return (
                  <Route
                    key={r.path ?? 'index'}
                    index={r.index}
                    path={r.path}
                    element={r.papeis ? <ProtectedRoute papeis={r.papeis}>{pagina}</ProtectedRoute> : pagina}
                  />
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
