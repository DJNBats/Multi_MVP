import { UserRound } from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from '@core/auth/AuthContext';
import { ModuleCard } from '@core/components';
import { PAPEIS } from '@core/lib/roles';
import type { Papel } from '@core/types';
import modules from '../../modules';
import companyArtwork from '@core/assets/company.png';
import propertyArtwork from '@core/assets/property.png';

const roleLabels: Record<Papel, string> = {
  [PAPEIS.ESTUDANTE]: 'Estudante',
  [PAPEIS.PROPRIETARIO]: 'Proprietário',
  [PAPEIS.EMPRESA]: 'Empresa',
  [PAPEIS.ADMINISTRADOR]: 'Administrador',
};

export default function HomePage() {
  const { utilizador } = useAuth();
  const role = utilizador?.papel;

  // Para simular sem backend, comente a linha `const role` acima
  // e descomente estas linhas. Depois teste /inicio?role=EMPRESA
  // ou /inicio?role=PROPRIETARIO.
  // const roleParam = new URLSearchParams(window.location.search).get('role');
  // const roleSimulado = Object.values(PAPEIS).find((papel) => papel === roleParam);
  // const role = roleSimulado ?? utilizador?.papel;

  return (
    <main className="mx-auto min-h-screen w-full bg-white font-sans text-texto">
      <header className="relative h-80.75 overflow-hidden rounded-b-[50%_15%] bg-linear-to-br from-sky-500 to-blue-700 text-white">
        <nav className="absolute top-4 right-6 z-10 flex items-center gap-5">
          <span className="text-xs">{role ? roleLabels[role] : 'Página Inicial'}</span>
          <Link
            to="/perfil"
            aria-label="Abrir perfil"
            className="flex size-13 items-center justify-center rounded-full bg-white text-sky-600 shadow-md transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <UserRound aria-hidden="true" size={27} strokeWidth={2.5} />
          </Link>
        </nav>

        <div className={`absolute left-10 ${utilizador ? 'top-29.5' : 'top-35'}`}>
          {utilizador && <p className="mb-1 text-base">Olá, {utilizador.nome}!</p>}
          <h1 className="text-[40px] leading-[1.05] font-semibold">Boas-vindas!</h1>
          <p className="mt-5 flex items-start gap-3 text-[23px] leading-[1.2]">
            <span aria-hidden="true" className="mt-1 h-6 w-1.5 shrink-0 rounded-full bg-white" />
            <span>Plataforma do Estudante</span>
          </p>
        </div>
      </header>

      <div className="flex items-center justify-center">
        <section className="p-6 flex flex-col gap-6 items-start">
          <p className="border-b border-slate-200 pb-2 text-base leading-5 text-texto-suave">
            Explore nossas Ofertas e funcionalidades
          </p>
          <div className="flex flex-col gap-6">
            {modules.map((modulo) => {
              const isAlojamento = modulo.id === 'alojamento';
              const disabled =
                (isAlojamento && role === PAPEIS.EMPRESA) || (!isAlojamento && role === PAPEIS.PROPRIETARIO);

              return (
                <ModuleCard
                  key={modulo.id}
                  modulo={modulo}
                  image={isAlojamento ? propertyArtwork : companyArtwork}
                  description={
                    isAlojamento
                      ? 'Busque por alojamentos segundo suas preferências.Ou, entre como proprietário.'
                      : 'Busque por estágios segundo suas aptidões! Ou entre como empresa.'
                  }
                  disabled={disabled}
                />
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
