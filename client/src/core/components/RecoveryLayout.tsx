import type { ReactNode } from 'react';
import { Link } from 'react-router';
import header from '../assets/recovery-header.webp';

export function RecoveryLayout({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <section className="recovery mx-auto w-full max-w-[393px] min-h-[852px] bg-white text-[#454545] font-[Arial,sans-serif]">
    <img src={header} alt="" className="block w-full h-auto" />
    <main className="px-[24px] pt-[30px] pb-10">
      <h1 className="mb-[18px] bg-gradient-to-r from-[#1050a5] to-[#00bced] bg-clip-text text-[48px] leading-none font-bold tracking-[-2px] text-transparent">{titulo}</h1>
      {children}
    </main>
  </section>;
}
export const fieldClass = 'block h-[49px] w-full rounded-full border border-[#00b9ed] px-6 text-[15px] text-[#0755a4] outline-none focus:ring-2 focus:ring-[#00b9ed]/30';
export const buttonClass = 'flex h-[49px] w-full items-center justify-center rounded-full bg-gradient-to-r from-[#104ba2] to-[#00bde9] text-[15px] text-white hover:brightness-95';
export const secondaryClass = 'flex h-[49px] w-full items-center justify-center rounded-full border border-[#1689db] text-[15px] text-[#0864b6] hover:bg-blue-50';
export const linkClass = 'block text-center text-[14px] text-[#20599a] underline hover:no-underline';
export const copyClass = 'mb-[18px] text-[15px] leading-[18px]';
export function BackLink() { return <Link to="/login" className={linkClass}>Voltar ao login</Link>; }
