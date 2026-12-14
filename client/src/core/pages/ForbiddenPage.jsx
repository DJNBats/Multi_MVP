import { Link } from 'react-router';

export default function ForbiddenPage() {
  return (
    <section className="text-center">
      <h1 className="text-2xl font-semibold">Acesso negado</h1>
      <p className="mt-2 text-texto-suave">Esta área não está disponível para o seu perfil.</p>
      <Link to="/" className="mt-6 inline-block rounded-full bg-marca px-6 py-2 text-white">Voltar ao início</Link>
    </section>
  );
}
