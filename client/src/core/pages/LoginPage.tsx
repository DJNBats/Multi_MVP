// Entrar com email e palavra-passe (POST /api/auth/login). Volta à página de onde veio, se houver.
import { useState, type FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '@core/auth/AuthContext';
import { Button, Input } from '@core/components';
import { mensagemDeErro } from '@core/lib/api';

export default function LoginPage() {
  const { entrar } = useAuth();
  const navegar = useNavigate();
  const local = useLocation();
  const destino = (local.state as { de?: string } | null)?.de ?? '/';
  const [erro, setErro] = useState<string | null>(null);
  const [aEnviar, setAEnviar] = useState(false);

  async function onSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    setErro(null);
    setAEnviar(true);
    try {
      await entrar(String(dados.get('email') ?? '').trim(), String(dados.get('password') ?? ''));
      navegar(destino, { replace: true });
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <div className="font-sans text-texto">
      <header className="relative h-40 overflow-hidden bg-linear-to-br from-sky-500 via-sky-600 to-blue-700 [clip-path:ellipse(108%_100%_at_100%_0%)]">
        <Link
          to="/"
          aria-label="Voltar à página inicial"
          className="absolute left-5 top-8 z-20 flex size-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <ArrowLeft size={24} aria-hidden="true" />
        </Link>
      </header>

      <main className="mx-auto w-full max-w-125 px-[clamp(24px,12vw,48px)] pb-12">
        <h1 className="mt-6 bg-linear-to-r from-[#0d47a1] to-[#00c6ff] bg-clip-text text-5xl font-semibold tracking-tight text-transparent">
          Entrar
        </h1>

        <form className="mt-10 space-y-3" onSubmit={onSubmit}>
          <Input name="email" type="email" placeholder="Email" autoComplete="email" required />
          <Input
            name="password"
            type="password"
            placeholder="Palavra-passe"
            autoComplete="current-password"
            required
          />
          {erro && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700">
              {erro}
            </p>
          )}
          <Button type="submit" className="mt-4" disabled={aEnviar}>
            {aEnviar ? 'A entrar…' : 'Entrar'}
          </Button>
          <p className="pt-2 text-center text-sm text-texto-suave">
            Ainda não tens conta?{' '}
            <Link to="/perfil" className="text-marca underline">
              Registar
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
