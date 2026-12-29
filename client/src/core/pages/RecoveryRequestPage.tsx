import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { RecoveryLayout, fieldClass, buttonClass, copyClass, BackLink } from '../components/RecoveryLayout';
export default function RecoveryRequestPage() {
  const [email,setEmail]=useState(''); const navigate=useNavigate();
  function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();navigate('/recuperar/enviada',{state:{email}});}
  return <RecoveryLayout titulo="Recuperar"><p className={copyClass}>Indique o email da sua conta. Se existir, enviamos uma ligação para criar uma nova palavra-passe.</p><form onSubmit={submit}><label htmlFor="email" className="mb-1 block text-[13px]">Email</label><input id="email" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="ana.lopes@uta.cv" className={fieldClass}/><button className={`${buttonClass} mt-[17px]`} type="submit">Enviar ligação</button></form><div className="mt-[17px]"><BackLink/></div></RecoveryLayout>;
}
