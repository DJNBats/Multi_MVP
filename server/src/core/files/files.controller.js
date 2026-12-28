import * as servico from './files.service.js';

export async function carregar(req, res) {
  const ficheiro = await servico.carregar(req.user, req.file, req.body.finalidade);
  res.status(201).json(ficheiro.metadados());
}

export async function abrir(req, res) {
  res.json(await servico.abrir(req.params.id, req.user));
}

export async function eliminar(req, res) {
  await servico.eliminar(req.params.id, req.user);
  res.status(204).end();
}
