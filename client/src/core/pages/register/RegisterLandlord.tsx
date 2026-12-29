import { Input } from '@core/components';
import { PAPEIS } from '@core/lib/roles';
import { RegisterFormFooter } from './RegisterFormFooter';
import { useRegisterForm } from './useRegisterForm';

export default function RegisterLandlord() {
  const { onSubmit, erro, aEnviar } = useRegisterForm(PAPEIS.PROPRIETARIO);

  return (
    <form className="mt-10 space-y-3" onSubmit={onSubmit}>
      <Input name="nome" placeholder="Primeiro e último nome" autoComplete="name" minLength={2} required />
      <Input name="email" type="email" placeholder="Seu email" autoComplete="email" required />
      <Input name="telefone" type="tel" placeholder="Nº de telefone" autoComplete="tel" />
      <Input
        name="password"
        type="password"
        placeholder="Palavra-passe (mínimo 8 caracteres)"
        autoComplete="new-password"
        minLength={8}
        required
      />
      <RegisterFormFooter erro={erro} aEnviar={aEnviar} />
    </form>
  );
}
