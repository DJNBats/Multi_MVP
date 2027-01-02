// client/src/App.tsx  (NÚCLEO) — rotas do núcleo e dos módulos (guião, secção 4.1).
import { Suspense } from 'react';
import type { ComponentType } from 'react';
import { Routes, Route } from 'react-router';
import modules from './modules';
import { ProtectedRoute } from '@core/auth/ProtectedRoute';
import { Spinner } from '@core/components';
import HomePage from '@core/pages/HomePage';
import NotFoundPage from '@core/pages/NotFoundPage';
import { ProfilePage } from '@core/pages/ProfilePage';
import RegisterPage from '@core/pages/RegisterPage';
import LoginPage from '@core/pages/LoginPage';
import WelcomePage from '@core/pages/welcome/WelcomePage';
import WelcomeAlojamentoPage from '@core/pages/welcome/WelcomeAlojamentoPage';
import WelcomeEstagiosPage from '@core/pages/welcome/WelcomeEstagiosPage';

const welcomePages: Record<string, ComponentType> = {
  alojamento: WelcomeAlojamentoPage,
  estagios: WelcomeEstagiosPage,
};

export default function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="perfil" element={<ProfilePage />} />
        <Route path="registo" element={<RegisterPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="inicio" element={<HomePage />} />
        <Route index element={<WelcomePage />} />
        <Route element={null}>
          {modules.map((m) => (
            <Route key={m.id} path={m.rota}>
              {m.rotas.map((r) => {
                const Pagina = r.index ? welcomePages[m.id] ?? r.Component : r.Component;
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
