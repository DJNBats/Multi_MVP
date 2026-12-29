import { Button } from '@core/components';
import { Input } from '@core/components/Input';

export default function RegisterCompany() {
  return (
    <form className="mt-10 space-y-3" onSubmit={(event) => event.preventDefault()}>
      <Input
        label="Nome da Empresa"
        placeholder="Nome da Empresa"
        required
      />
      <Input
        placeholder="Identificação Fiscal da Empresa"
        required
      />
      <Input
        type="email"
        placeholder="Email da Empresa"
        required
      />
      <Input
        type="tel"
        placeholder="Nº de telefone"
        required
      />
      <Input
        type="password"
        placeholder="Palavra-passe"
        required
      />
      <Button type="submit" className="mt-4">
        Registar
      </Button>
    </form>
  );
}