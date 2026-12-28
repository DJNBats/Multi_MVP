import type { ComponentType } from 'react';
import { Link, useSearchParams } from 'react-router';
import { PAPEIS } from '@core/lib/roles';
import type { Papel } from '@core/types';
import { RegisterLayout } from '@core/layouts/RegisterLayout';
import RegisterCompany from './register/RegisterCompany';
import RegisterLandlord from './register/RegisterLandlord';
import RegisterStudent from './register/RegisterStudent';

type RegisterRole = Exclude<Papel, 'ADMINISTRADOR'>;

const registerForms = {
  [PAPEIS.ESTUDANTE]: RegisterStudent,
  [PAPEIS.EMPRESA]: RegisterCompany,
  [PAPEIS.PROPRIETARIO]: RegisterLandlord,
} satisfies Record<RegisterRole, ComponentType>;

function isRegisterRole(role: string | null): role is RegisterRole {
  return role === PAPEIS.ESTUDANTE || role === PAPEIS.EMPRESA || role === PAPEIS.PROPRIETARIO;
}

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const role = searchParams.get('role');

  if (!isRegisterRole(role)) {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="text-2xl font-semibold text-texto">Selecione um perfil para continuar</h1>
        <Link to="/perfil" className="text-marca underline">
          Voltar à seleção de perfil
        </Link>
      </main>
    );
  }

  const RegisterForm = registerForms[role];

  return (
    <RegisterLayout role={role}>
      <RegisterForm />
    </RegisterLayout>
  );
}
