import { Button, Divider } from '@core/components';
import { Input } from '@core/components/Input';

export default function RegisterStudent() {
  return (
    <form className="mt-10 space-y-3" >
      <Input
        placeholder="Primeiro e último nome"
        autoComplete="name"
        required
      />
      <Input
        type="email"
        placeholder="Seu email"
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
      <div className="pt-4">
        <Divider />
      </div>
      <Button type="button" variant="outline">
        <span className="font-bold text-marca">G</span>
      </Button>
    </form>
  );
}