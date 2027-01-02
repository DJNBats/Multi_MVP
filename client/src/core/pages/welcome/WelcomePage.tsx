import { useEffect } from 'react';
import { useNavigate } from 'react-router';

const WELCOME_DURATION_MS = 2500;

export default function WelcomePage() {
  const navigate = useNavigate();

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      navigate('/perfil', { replace: true });
    }, WELCOME_DURATION_MS);

    return () => window.clearTimeout(timeout);
  }, [navigate]);

  return (
    <main
      aria-label="Boas-vindas à Plataforma do Estudante"
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white font-sans"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-35 -right-28 size-64 rounded-full bg-linear-to-br from-sky-500 to-blue-800 shadow-[inset_0_-5px_6px_rgba(0,0,0,0.18)]" />
        <div className="absolute top-22 -right-20 h-64 w-72 rotate-[-28deg] rounded-[45%] bg-slate-50/80" />
        <div className="absolute -bottom-34 -left-28 h-112 w-76 rotate-[-22deg] rounded-[50%] bg-sky-100/85" />
        <div className="absolute -bottom-38 -left-34 size-84 rounded-full bg-linear-to-br from-cyan-400 to-sky-600 shadow-[inset_-5px_5px_7px_rgba(0,0,0,0.18)]" />
        <div className="absolute -bottom-32 left-38 h-72 w-28 rotate-35 rounded-[50%] bg-sky-100/80" />
        <div className="absolute -bottom-38 left-52 h-48 w-40 rotate-[-24deg] rounded-[50%] bg-slate-100" />
      </div>

      <section className="relative z-10 -mt-10 text-center">
        <h1 className="bg-linear-to-r from-marca to-marca-clara bg-clip-text text-5xl leading-tight font-bold text-transparent">
          Boas-vindas!
        </h1>
        <p className="mt-1 text-base text-marca">
          Plataforma do Estudante
        </p>
      </section>
    </main>
  );
}