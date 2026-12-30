// FicheiroService (modelação 3.2 e 5.5): validar · carregar · urlAcesso.
// Os módulos usam carregar, obterFicheiro e urlAcesso; nunca falam com o Cloudinary.
import { isValidObjectId } from 'mongoose';
import File from './file.model.js';
import { armazenamento } from './storage/index.js';
import { registarAcao } from '#core/audit/audit.service.js';
import { AppError } from '#core/lib/AppError.js';

const MB = 1024 * 1024;

// Tipo real pela assinatura (primeiros bytes), não pelo nome nem pelo mimetype do browser.
const FORMATOS = [
  { assinatura: [0xff, 0xd8, 0xff], tipo: 'IMAGEM', mimeType: 'image/jpeg', formato: 'jpg', maxBytes: 2 * MB },
  { assinatura: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], tipo: 'IMAGEM', mimeType: 'image/png', formato: 'png', maxBytes: 2 * MB },
  { assinatura: [0x25, 0x50, 0x44, 0x46, 0x2d], tipo: 'PDF', mimeType: 'application/pdf', formato: 'pdf', maxBytes: 5 * MB },
];

const REGRAS = {
  FOTO_PERFIL: { tipos: ['IMAGEM'], visibilidade: 'PUBLICO', erro: 'Só imagens JPG ou PNG até 2 MB' },
  FOTO_ANUNCIO: { tipos: ['IMAGEM'], visibilidade: 'PUBLICO', erro: 'Só imagens JPG ou PNG até 2 MB' },
  CV: { tipos: ['PDF'], visibilidade: 'PRIVADO', erro: 'Só PDF até 5 MB' },
  DOCUMENTO: { tipos: ['PDF', 'IMAGEM'], visibilidade: 'PRIVADO', erro: 'Só PDF até 5 MB ou imagens JPG ou PNG até 2 MB' },
};

export const TAMANHO_MAXIMO = Math.max(...FORMATOS.map((f) => f.maxBytes));

export function detetarFormato(buffer) {
  return FORMATOS.find((f) => f.assinatura.every((byte, i) => buffer[i] === byte));
}

// Devolve o formato e a visibilidade, ou lança 400 com a regra da finalidade.
export function validar(ficheiro, finalidade) {
  const regra = REGRAS[finalidade];
  if (!regra) throw new AppError(400, 'Finalidade inválida');
  if (!ficheiro?.buffer?.length) throw new AppError(400, 'Falta o ficheiro');
  const formato = detetarFormato(ficheiro.buffer);
  if (!formato || !regra.tipos.includes(formato.tipo) || ficheiro.buffer.length > formato.maxBytes) {
    throw new AppError(400, regra.erro);
  }
  return { formato, visibilidade: regra.visibilidade };
}

const privado = (ficheiro) => ficheiro.visibilidade === 'PRIVADO';
const formatoDe = (ficheiro) => FORMATOS.find((f) => f.mimeType === ficheiro.mimeType).formato;

// A foto de perfil é uma por conta. A nova substitui os metadados da antiga numa só operação e com o mesmo id:
// se falhar, a antiga fica como estava. Devolve também a antiga, para se apagar o conteúdo.
async function substituirFotoPerfil(dados) {
  const { donoId, finalidade } = dados;
  const substituir = () =>
    File.findOneAndReplace({ donoId, finalidade }, dados, {
      upsert: true, returnDocument: 'before', includeResultMetadata: true,
    });
  const { value: antiga, lastErrorObject } = await substituir().catch((erro) => {
    // Dois primeiros envios ao mesmo tempo: o índice único recusa um, que à segunda já encontra a foto do outro.
    if (erro.code === 11000) return substituir();
    throw erro;
  });
  return { antiga, novo: File.hydrate({ ...dados, _id: antiga?._id ?? lastErrorObject.upserted }) };
}

export async function carregar(dono, ficheiro, finalidade) {
  const { formato, visibilidade } = validar(ficheiro, finalidade);
  const storage = armazenamento();
  const { publicId } = await storage.carregar(ficheiro.buffer, { privado: visibilidade === 'PRIVADO' });
  const dados = {
    donoId: dono._id,
    finalidade,
    tipo: formato.tipo,
    mimeType: formato.mimeType,
    tamanhoBytes: ficheiro.buffer.length,
    publicId,
    visibilidade,
    createdAt: new Date(),
  };

  let novo;
  let antiga;
  try {
    if (finalidade === 'FOTO_PERFIL') ({ novo, antiga } = await substituirFotoPerfil(dados));
    else novo = await File.create(dados);
  } catch (erro) {
    // Sem metadados o ficheiro ficava perdido no Cloudinary.
    await storage.apagar(publicId, { privado: visibilidade === 'PRIVADO' }).catch(() => {});
    throw erro;
  }
  // Só agora, com a nova já guardada.
  if (antiga) await storage.apagar(antiga.publicId, { privado: privado(antiga) }).catch(() => {});
  await registarAcao(dono._id, 'FICHEIRO_CARREGADO', { tipo: 'File', id: novo._id });
  return novo;
}

export async function obterFicheiro(id) {
  return isValidObjectId(id) ? File.findById(id) : null;
}

// URL para abrir o ficheiro. PRIVADO: assinada e válida 5 minutos. Verificar a permissão antes.
export function urlAcesso(ficheiro) {
  return armazenamento().urlAcesso(ficheiro.publicId, { privado: privado(ficheiro), formato: formatoDe(ficheiro) });
}

const podeGerir = (ficheiro, user) => String(ficheiro.donoId) === user.id || user.papel === 'ADMINISTRADOR';

// GET /api/files/:id. Os ficheiros PRIVADO só abrem ao dono e ao Administrador; outras regras
// (ex.: a empresa que recebeu a candidatura) ficam no módulo, que chama urlAcesso depois de verificar.
export async function abrir(id, user) {
  const ficheiro = await obterFicheiro(id);
  if (!ficheiro) throw new AppError(404, 'Ficheiro não encontrado');
  if (privado(ficheiro) && !podeGerir(ficheiro, user)) throw new AppError(403, 'Acesso negado');
  return { ...ficheiro.metadados(), url: urlAcesso(ficheiro) };
}

export async function eliminar(id, user) {
  const ficheiro = await obterFicheiro(id);
  if (!ficheiro) throw new AppError(404, 'Ficheiro não encontrado');
  if (!podeGerir(ficheiro, user)) throw new AppError(403, 'Acesso negado');
  await armazenamento().apagar(ficheiro.publicId, { privado: privado(ficheiro) });
  await ficheiro.deleteOne();
  await registarAcao(user._id, 'FICHEIRO_ELIMINADO', { tipo: 'File', id: ficheiro._id });
}
