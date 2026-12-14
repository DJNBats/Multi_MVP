import modules from '../../modules.js';
import { ModuleCard } from '@core/components/index.js';

export default function HomePage() {
  return (
    <section>
      <h1 className="text-4xl font-semibold text-marca">Boas-vindas!</h1>
      <p className="mt-2 text-texto-suave">Explore as nossas ofertas e funcionalidades.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {modules.map((m) => <ModuleCard key={m.id} modulo={m} />)}
      </div>
    </section>
  );
}
