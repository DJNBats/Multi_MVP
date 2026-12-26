import * as servico from './auth.service.js';
import { iniciarSessao, terminarSessao } from './auth.cookie.js';
import { perfilDaConta } from '#core/users/users.service.js';

export async function registar(req, res) {
  const user = await servico.registar(req.body);
  res.status(201).json(await perfilDaConta(user));
}

export async function entrar(req, res) {
  const user = await servico.autenticar(req.body);
  iniciarSessao(res, user.id);
  res.json(await perfilDaConta(user));
}

export function sair(_req, res) {
  terminarSessao(res);
  res.status(204).end();
}
