// O JWT viaja num cookie httpOnly: o JavaScript do browser nao o consegue ler.
import jwt from 'jsonwebtoken';
import ms from 'ms';
import { env } from '#config/env.js';

export const COOKIE = 'sessao';

const opcoes = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: env.NODE_ENV === 'production',
  path: '/',
});

function segredo() {
  if (!env.JWT_SECRET) throw new Error('JWT_SECRET em falta no server/.env');
  return env.JWT_SECRET;
}

export function iniciarSessao(res, user) {
  const token = jwt.sign({ v: user.sessaoVersao ?? 0 }, segredo(), {
    subject: String(user.id),
    expiresIn: env.JWT_EXPIRES_IN,
    algorithm: 'HS256',
  });
  res.cookie(COOKIE, token, { ...opcoes(), maxAge: ms(env.JWT_EXPIRES_IN) });
}

export function terminarSessao(res) {
  res.clearCookie(COOKIE, opcoes());
}

export function lerToken(token) {
  return jwt.verify(token, segredo(), { algorithms: ['HS256'] });
}