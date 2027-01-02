import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

type WelcomeModulesLayoutProps = {
  moduleName: string;
  subtitle: string;
  artwork: string;
  children: ReactNode;
};

export function WelcomeModulesLayout({
  moduleName,
  subtitle,
  artwork,
  children,
}: WelcomeModulesLayoutProps) {
  return (
    <main className="mx-auto min-h-screen w-full  bg-white font-sans text-texto">
      <section className="relative h-90 overflow-hidden rounded-b-[50%_15%] bg-linear-to-br from-marca-clara to-marca text-white">
        <div className="relative z-10 flex items-center justify-between px-7 pt-8">
          <Link
            to="/inicio"
            aria-label="Voltar ao início"
            className="rounded-full p-1 transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
          >
            <ChevronLeft aria-hidden="true" size={24} strokeWidth={2.5} />
          </Link>
          <span className="text-sm">{moduleName}</span>
        </div>
        <div className="absolute inset-x-0 bottom-2 mx-auto flex h-58.75 max-w-85 items-end justify-center">
          <img
            src={artwork}
            className="absolute bottom-0 left-1/2 h-197.75 w-197.75 max-w-none -translate-x-1/2"
          />
        </div>
      </section>

      <section className="px-8 pb-10 pt-5 gap-4 flex flex-col md:items-center">
        <div>
          <h1 className="bg-linear-to-r from-marca to-marca-clara bg-clip-text text-[40px] leading-tight font-semibold text-transparent">
            Boas-vindas
          </h1>
          <p className="text-[23px] leading-tight text-texto">
            {subtitle}
          </p>
        </div>
        {children}
      </section>
    </main>
  );
}
