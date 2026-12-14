import { Link } from 'react-router';

export function ModuleCard({ modulo }) {
  return (
    <Link
      to={modulo.rota}
      className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow transition hover:shadow-md"
    >
      <img src={modulo.icone} alt="" className="h-10 w-10" />
      <div>
        <h2 className="text-lg font-semibold text-texto">{modulo.nome}</h2>
        <p className="text-sm text-texto-suave">{modulo.descricao}</p>
      </div>
    </Link>
  );
}
