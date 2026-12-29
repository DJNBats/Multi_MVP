// Envio comum aos três formulários de registo: regista, entra e segue para a página inicial.
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@core/auth/AuthContext';
import { mensagemDeErro } from '@core/lib/api';
import type { PapelRegisto } from '@core/types';

const texto = (dados: FormData, campo: string) => String(dados.get(campo) ?? '').trim();

export function useRegisterForm(papel: PapelRegisto) {
  const { registar } = useAuth();
  const navegar = useNavigate();
  const [erro, setErro] = useState<string | null>(null);
  const [aEnviar, setAEnviar] = useState(false);

  async function onSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const telefone = texto(dados, 'telefone');

    setErro(null);
    setAEnviar(true);
    try {
      await registar({
        nome: texto(dados, 'nome'),
        email: texto(dados, 'email'),
        password: String(dados.get('password') ?? ''),
        papel,
        aceitaTermos: true,
        ...(telefone ? { telefone } : {}),
      });
      navegar('/', { replace: true });
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    } finally {
      setAEnviar(false);
    }
  }

  return { onSubmit, erro, aEnviar };
}
