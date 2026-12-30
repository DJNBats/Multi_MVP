import type { ReactNode } from 'react';
import { Link } from 'react-router';
import header from '../assets/recovery-header.webp';

export function RecoveryLayout({
  titulo,
  children,
}: {
  titulo: string;
  children: ReactNode;
}) {
  return (
    <section className="recovery mx-auto min-h-[852px] w-full max-w-[393px] bg-white font-sans text-texto">
      <img src={header} alt="" className="block h-auto w-full" />

      <main className="px-6 pt-[30px] pb-10">
        <h1 className="mb-[18px] bg-linear-to-r from-marca to-marca-clara bg-clip-text text-[48px] leading-none font-bold tracking-[-2px] text-transparent">
          {titulo}
        </h1>

        {children}
      </main>
    </section>
  );
}

export const secondaryClass =
  'flex h-[49px] w-full items-center justify-center rounded-full border border-marca text-[15px] text-marca hover:bg-blue-50';

export const linkClass =
  'block text-center text-[14px] text-marca underline hover:no-underline';

export const copyClass = 'mb-[18px] text-[15px] leading-[18px]';

export function BackLink() {
  return (
    <Link to="/login" className={linkClass}>
      Voltar ao login
    </Link>
  );
}
