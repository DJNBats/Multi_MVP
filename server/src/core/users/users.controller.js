import * as servico from './users.service.js';
import { terminarSessao } from '#core/auth/auth.cookie.js';

export function obter(req, res) {
  res.json(req.user.perfilPublico());
}

export async function atualizar(req, res) {
  const user = await servico.atualizarPerfil(req.user, req.body);
  res.json(user.perfilPublico());
}

export async function eliminar(req, res) {
  await servico.eliminarConta(req.user, req.body.password);
  terminarSessao(res);
  res.status(204).end();
}