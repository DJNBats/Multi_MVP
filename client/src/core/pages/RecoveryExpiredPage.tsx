import { Link } from 'react-router';
import { TriangleAlert } from 'lucide-react';
import { RecoveryLayout, buttonClass, copyClass, BackLink } from '../components/RecoveryLayout';
export default function RecoveryExpiredPage(){return <RecoveryLayout titulo="Expirou"><div role="alert" className="mb-[18px] flex min-h-[44px] items-center gap-3 rounded-[12px] bg-[#fce6e5] px-4 text-[13px]"><TriangleAlert size={20} className="shrink-0 text-[#e42b25]"/>Esta ligação expirou ou já foi usada.</div><p className={copyClass}>Por segurança, cada ligação dura 1 hora e só pode ser usada uma vez. Peça uma nova para continuar.</p><Link to="/recuperar" className={buttonClass}>Pedir nova ligação</Link><div className="mt-[17px]"><BackLink/></div></RecoveryLayout>;}
