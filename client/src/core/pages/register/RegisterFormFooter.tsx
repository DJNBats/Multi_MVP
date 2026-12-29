// Fim comum dos formulários de registo: termos, erro do servidor e botão.
import { Link } from 'react-router';
import { Button, Checkbox } from '@core/components';

export function RegisterFormFooter({ erro, aEnviar }: { erro: string | null; aEnviar: boolean }) {
  return (
    <>
      <Checkbox
        name="aceitaTermos"
        required
        className="pt-1"
        label="Aceito os termos de utilização e a política de privacidade da plataforma."
      />
      {erro && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700">
          {erro}
        </p>
      )}
      <Button type="submit" className="mt-4" disabled={aEnviar}>
        {aEnviar ? 'A registar…' : 'Registar'}
      </Button>
      <p className="pt-2 text-center text-sm text-texto-suave">
        Já tens conta?{' '}
        <Link to="/login" className="text-marca underline">
          Entrar
        </Link>
      </p>
    </>
  );
}
