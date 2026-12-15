// Página «em construção» usada pelos módulos enquanto as páginas reais não existem.
export default function UnderConstructionPage({ titulo = 'Em construção' }: { titulo?: string }) {
  return (
    <section className="rounded-2xl bg-white p-10 text-center shadow">
      <h1 className="text-2xl font-semibold text-marca">{titulo}</h1>
      <p className="mt-2 text-texto-suave">Esta página está em construção.</p>
    </section>
  );
}
