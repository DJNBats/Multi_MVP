// Página «em construção» usada pelos módulos na Fase 0 e na Fase 1.
export default function UnderConstructionPage({ titulo = 'Em construção' }) {
  return (
    <section className="rounded-2xl bg-white p-10 text-center shadow">
      <h1 className="text-2xl font-semibold text-marca">{titulo}</h1>
      <p className="mt-2 text-texto-suave">Esta página está em construção.</p>
    </section>
  );
}
