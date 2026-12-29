import { Input } from '@core/components';
import { PAPEIS } from '@core/lib/roles';
import { RegisterFormFooter } from './RegisterFormFooter';
import { useRegisterForm } from './useRegisterForm';

// O NIF, o setor e a descrição ficam no perfil da empresa do módulo Estágios, não no registo.
export default function RegisterCompany() {
  const { onSubmit, erro, aEnviar } = useRegisterForm(PAPEIS.EMPRESA);

  return (
    <form className="mt-10 space-y-3" onSubmit={onSubmit}>
      <Input
        name="nome"
        label="Nome da Empresa"
        placeholder="Nome da Empresa"
        autoComplete="organization"
        minLength={2}
        required
      />
      <Input name="email" type="email" placeholder="Email da Empresa" autoComplete="email" required />
      <Input name="telefone" type="tel" placeholder="Nº de telefone" autoComplete="tel" />
      <Input
        name="password"
        type="password"
        placeholder="Palavra-passe (mínimo 8 caracteres)"
        autoComplete="new-password"
        minLength={8}
        required
      />
      <p className="text-xs text-texto-suave">
        A conta da empresa fica a aguardar a validação do Administrador antes de poder publicar vagas.
      </p>
      <RegisterFormFooter erro={erro} aEnviar={aEnviar} />
    </form>
  );
}
