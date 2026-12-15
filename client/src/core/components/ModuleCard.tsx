import { Link } from 'react-router';
import type { ModuloFrontend } from '@core/types';

export function ModuleCard({ modulo }: { modulo: ModuloFrontend }) {
  const Icone = modulo.icone;
  return (
    <Link
      to={modulo.rota}
      className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow transition hover:shadow-md"
    >
      <Icone className="h-10 w-10 text-marca" aria-hidden />
      <div>
        <h2 className="text-lg font-semibold text-texto">{modulo.nome}</h2>
        <p className="text-sm text-texto-suave">{modulo.descricao}</p>
      </div>
    </Link>
  );
}
