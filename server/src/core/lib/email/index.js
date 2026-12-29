// EmailGateway (modelação 3.1): o auth.service só fala com esta interface.
// enviar({ para, assunto, texto, html }) → Promise<void>
import { env } from '#config/env.js';
import { AppError } from '#core/lib/AppError.js';
import { criarBrevoEmail } from './brevo.js';
import { criarResendEmail } from './resend.js';

let atual;

export function emailConfigurado() {
  return Boolean(env.EMAIL_API_KEY && env.EMAIL_FROM);
}

// Sem chave, fora da produção: o email aparece na consola, para se poder testar em casa.
const consola = {
  async enviar({ para, assunto, texto }) {
    console.log(`[email] Para: ${para}\n[email] Assunto: ${assunto}\n${texto}`);
  },
};

// "Plataforma Integrada do Estudante <nao-responder@exemplo.cv>" → { nome, email }
export function lerRemetente(texto) {
  const partes = /^\s*(.*?)\s*<([^>]+)>\s*$/.exec(texto);
  return partes ? { nome: partes[1] || undefined, email: partes[2].trim() } : { email: texto.trim() };
}

export function email() {
  if (atual) return atual;
  if (!emailConfigurado()) {
    if (env.NODE_ENV === 'production') throw new AppError(503, 'Envio de email não configurado');
    return consola;
  }
  const opcoes = { apiKey: env.EMAIL_API_KEY, remetente: lerRemetente(env.EMAIL_FROM) };
  atual = env.EMAIL_PROVIDER === 'resend' ? criarResendEmail(opcoes) : criarBrevoEmail(opcoes);
  return atual;
}

// Só para os testes: troca o serviço real por um falso (undefined repõe o real).
export function definirEmail(implementacao) {
  atual = implementacao;
}
