// client/src/App.tsx
import { Suspense } from 'react';
import { Routes, Route } from 'react-router';
import modules from './modules';
import { AppLayout } from '@core/layouts/AppLayout';
import { ProtectedRoute } from '@core/auth/ProtectedRoute';
import { Spinner } from '@core/components';

import HomePage from '@core/pages/HomePage';
import NotFoundPage from '@core/pages/NotFoundPage';
import { ProfilePage } from '@core/pages/ProfilePage';
import RegisterPage from '@core/pages/RegisterPage';
import LoginPage from '@core/pages/LoginPage';

import RecoveryRequestPage from '@core/pages/RecoveryRequestPage';
import RecoverySentPage from '@core/pages/RecoverySentPage';
import RecoveryNewPasswordPage from '@core/pages/RecoveryNewPasswordPage';
import RecoveryExpiredPage from '@core/pages/RecoveryExpiredPage';

export default function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="perfil" element={<ProfilePage />} />
        <Route path="registo" element={<RegisterPage />} />
        <Route path="login" element={<LoginPage />} />

        {/* Recuperação da palavra-passe — Núcleo */}
        <Route
          path="/recuperar"
          element={<RecoveryRequestPage />}
        />
        <Route
          path="/recuperar/enviada"
          element={<RecoverySentPage />}
        />
        <Route
          path="/recuperar/nova"
          element={<RecoveryNewPasswordPage />}
        />
        <Route
          path="/recuperar/expirada"
          element={<RecoveryExpiredPage />}
        />

        {/* Layout geral da plataforma */}
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />

          {/* Rotas dos módulos */}
          {modules.map((m) => (
            <Route key={m.id} path={m.rota}>
              {m.rotas.map((r) => {
                const Pagina = r.Component;

                const pagina = r.papeis ? (
                  <ProtectedRoute papeis={r.papeis}>
                    <Pagina />
                  </ProtectedRoute>
                ) : (
                  <Pagina />
                );

                return r.index ? (
                  <Route key="index" index element={pagina} />
                ) : (
                  <Route
                    key={r.path}
                    path={r.path}
                    element={pagina}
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