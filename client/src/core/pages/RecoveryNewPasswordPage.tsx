import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { api, ApiError, mensagemDeErro } from '../lib/api';
import { Input, Button } from '../components';
import {
  RecoveryLayout,
  copyClass,
  linkClass,
} from '../layouts/RecoveryLayout';

export default function RecoveryNewPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [erro, setErro] = useState('');
  const [aEnviar, setAEnviar] = useState(false);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro('');

    if (password !== confirm) {
      setErro('As palavras-passe não coincidem.');
      return;
    }

    if (!token) {
      navigate('/recuperar/expirada');
      return;
    }

    setAEnviar(true);

    try {
      await api.post('/auth/reset', {
        token,
        nova: password,
      });

      navigate('/login', { replace: true, state: { aviso: 'Palavra-passe alterada. Entre com a nova.' } });
    } catch (error) {
      if (error instanceof ApiError && error.status === 400) {
        navigate('/recuperar/expirada', { replace: true });
        return;
      }

      setErro(mensagemDeErro(error));
    } finally {
      setAEnviar(false);
    }
  }

  if (!token) {
    return (
      <RecoveryLayout titulo="Ligação inválida">
        <p className={copyClass}>
          Esta ligação não contém um token válido. Peça uma nova ligação para
          redefinir a sua palavra-passe.
        </p>

        <Link to="/recuperar" className={linkClass}>
          Pedir nova ligação
        </Link>
      </RecoveryLayout>
    );
  }

  return (
    <RecoveryLayout titulo="Redefinir">
      <p className={copyClass}>
        Escolha uma nova palavra-passe para a sua conta.
      </p>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <Input
          label="Nova palavra-passe"
          id="new-password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Mínimo de 8 caracteres"
        />

        <Input
          label="Confirmar palavra-passe"
          id="confirm-password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="Confirme a palavra-passe"
        />

        {erro && (
          <p role="alert" className="text-sm text-red-700">
            {erro}
          </p>
        )}

        <Button type="submit" disabled={aEnviar} className="mt-1">
          {aEnviar ? 'A guardar...' : 'Guardar palavra-passe'}
        </Button>
      </form>
    </RecoveryLayout>
  );
}
