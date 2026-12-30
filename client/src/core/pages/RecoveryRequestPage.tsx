import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../lib/api';
import { Input, Button } from '../components';
import {
  RecoveryLayout,
  copyClass,
  BackLink,
} from '../layouts/RecoveryLayout';

export default function RecoveryRequestPage() {
  const [email, setEmail] = useState('');
  const [aEnviar, setAEnviar] = useState(false);
  const [erro, setErro] = useState('');
  const navigate = useNavigate();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro('');
    setAEnviar(true);

    try {
      await api.post('/auth/forgot', { email });

      navigate('/recuperar/enviada');
    } catch {
      setErro(
        'Não foi possível processar o pedido. Verifique a ligação e tente novamente.',
      );
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <RecoveryLayout titulo="Recuperar">
      <p className={copyClass}>
        Indique o email da sua conta. Se existir, enviaremos uma ligação para
        criar uma nova palavra-passe.
      </p>

      <form onSubmit={submit}>
        <Input
          label="Email"
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Introduza o seu email"
        />

        {erro && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {erro}
          </p>
        )}

        <Button
          type="submit"
          disabled={aEnviar}
          className="mt-[17px]"
        >
          {aEnviar ? 'A enviar...' : 'Enviar ligação'}
        </Button>
      </form>

      <div className="mt-[17px]">
        <BackLink />
      </div>
    </RecoveryLayout>
  );
}
