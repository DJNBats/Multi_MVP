import { Link } from 'react-router';
import type { ModuloFrontend } from '@core/types';

type ModuleCardProps = {
  modulo: ModuloFrontend;
  image: string;
  description: string;
  disabled?: boolean;
};

export function ModuleCard({ modulo, image, description, disabled = false }: ModuleCardProps) {
  const content = (
    <>
      <div className="relative z-10 min-w-0 flex-1 pr-28">
        <h2 className="text-base leading-5 font-semibold text-black">{modulo.nome}</h2>
        <p className="mt-2 whitespace-pre-line text-xs leading-4.25 text-texto-suave">{description}</p>
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 w-30 overflow-hidden rounded-bl-[2.5rem] bg-linear-to-br from-blue-800 to-sky-400"
      >
        <img
          src={image}
          className="absolute bottom-0 left-1/2 h-87.5 w-87.5 max-w-none -translate-x-1/2"
        />
      </div>
    </>
  );
  const cardClassName =
    'relative flex h-36 items-center overflow-hidden rounded-[30px] bg-white px-7 shadow-[0_3px_5px_rgba(0,0,0,0.28)] transition';

  if (disabled) {
    return (
      <div aria-disabled="true" className={`${cardClassName} cursor-not-allowed opacity-35`}>
        {content}
      </div>
    );
  }

  return (
    <Link
      to={modulo.rota}
      className={`
        ${cardClassName} 
        hover:shadow-[0_5px_10px_rgba(0,0,0,0.24)] 
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca
      `}
    >
      {content}
    </Link>
  );
}
