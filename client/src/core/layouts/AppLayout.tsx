// Cabeçalho, conteúdo e rodapé comuns a todas as páginas.
import { Link, NavLink, Outlet } from 'react-router';
import { useAuth } from '@core/auth/AuthContext';
import modules from '../../modules';

const NOME = import.meta.env.VITE_APP_NOME ?? 'Plataforma Integrada do Estudante';

export function AppLayout() {
  const { utilizador, sair } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-texto">
      <header className="bg-gradient-to-r from-marca to-marca-clara text-white">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-3">
          <Link to="/" className="mr-auto font-semibold">{NOME}</Link>
          {modules.map((m) => (
            <NavLink key={m.id} to={m.rota} className="text-sm hover:underline">{m.nome}</NavLink>
          ))}
          {utilizador ? (
            <>
              <span className="text-sm">{utilizador.nome}</span>
              <button
                type="button"
                onClick={() => void sair()}
                className="rounded-full bg-white px-4 py-1 text-sm text-marca"
              >
                Sair
              </button>
            </>
          ) : (
            <Link to="/login" className="rounded-full bg-white px-4 py-1 text-sm text-marca">Entrar</Link>
          )}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="py-6 text-center text-xs text-texto-suave">GP4ANO · UTA · MVP</footer>
    </div>
  );
}
