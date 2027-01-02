// ArmazenamentoGateway (modelação 3.2): o files.service só fala com esta interface.
// carregar(buffer, { privado }) → { publicId } · apagar(publicId, { privado }) · urlAcesso(publicId, { privado, formato })
import { env } from '#config/env.js';
import { AppError } from '#core/lib/AppError.js';
import { criarCloudinaryStorage } from './cloudinary.js';

let atual;

export function cloudinaryConfigurado() {
  return Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);
}

export function armazenamento() {
  if (atual) return atual;
  if (!cloudinaryConfigurado()) throw new AppError(503, 'Armazenamento de ficheiros não configurado');
  atual = criarCloudinaryStorage({
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    apiSecret: env.CLOUDINARY_API_SECRET,
    pasta: env.CLOUDINARY_FOLDER,
  });
  return atual;
}

// Só para os testes: troca o Cloudinary por um armazenamento falso (undefined repõe o real).
export function definirArmazenamento(implementacao) {
  atual = implementacao;
}
