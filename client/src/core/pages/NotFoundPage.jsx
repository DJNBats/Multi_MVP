import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <section className="text-center">
      <h1 className="text-2xl font-semibold">Página não encontrada</h1>
      <p className="mt-2 text-texto-suave">A ligação pode estar errada ou a página já não existe.</p>
      <Link to="/" className="mt-6 inline-block rounded-full bg-marca px-6 py-2 text-white">Ir para o início</Link>
    </section>
  );
}
