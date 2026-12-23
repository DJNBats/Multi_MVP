import * as servico from './auth.service.js';
import { iniciarSessao, terminarSessao } from './auth.cookie.js';

export async function registar(req, res) {
  const user = await servico.registar(req.body);
  res.status(201).json(user.perfilPublico());
}

export async function entrar(req, res) {
  const user = await servico.autenticar(req.body);
  iniciarSessao(res, user.id);
  res.json(user.perfilPublico());
}

export function sair(_req, res) {
  terminarSessao(res);
  res.status(204).end();
}