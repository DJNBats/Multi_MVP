import type { ReactNode } from 'react';
import { ArrowLeft, Info } from 'lucide-react';
import { Link } from 'react-router';
import type { Papel } from '@core/types';
import companyImage from '@core/assets/company.png';
import propertyImage from '@core/assets/property.png';
import studentImage from '@core/assets/student.png';

type RegisterRole = Exclude<Papel, 'ADMINISTRADOR'>;

interface Props {
  role: RegisterRole;
  children: ReactNode;
}

const roleDetails: Record<RegisterRole, { label: string; image: string; position: string }> = {
  ESTUDANTE: {
    label: 'Estudante',
    image: studentImage,
    position: 'left-1/2',
  },
  EMPRESA: {
    label: 'Empresa',
    image: companyImage,
    position: 'left-[68%]',
  },
  PROPRIETARIO: {
    label: 'Proprietário',
    image: propertyImage,
    position: 'left-[65%]',
  },
};

export function RegisterLayout({ role, children }: Props) {
  const { label, image, position } = roleDetails[role];

  return (
    <div className="font-sans text-texto">
      <header className="relative h-57.5 overflow-hidden bg-linear-to-br from-sky-500 via-sky-600 to-blue-700 [clip-path:ellipse(108%_100%_at_100%_0%)]">
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className={`absolute bottom-0 z-0 w-[min(720px,185vw)] max-w-none -translate-x-1/2 ${position}`}
        />
        <Link
          to="/perfil"
          aria-label="Voltar à escolha de perfil"
          className="absolute left-5 top-8 z-20 flex size-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <ArrowLeft size={24} aria-hidden="true" />
        </Link>
      </header>

      <main className="mx-auto w-full max-w-125 px-[clamp(24px,12vw,48px)] pb-12">
        <div className="mt-6 flex items-center justify-between gap-4">
          <h1 className="bg-linear-to-r from-[#0d47a1] to-[#00c6ff] bg-clip-text text-5xl font-semibold tracking-tight text-transparent">
            Registar
          </h1>
          <span className="flex items-center gap-1 text-xs text-texto-suave">
            {label}
            <Info size={12}/>
          </span>
        </div>
        {children}
      </main>
    </div>
  );
}
