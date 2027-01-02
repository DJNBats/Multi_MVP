// CloudinaryStorage (modelação 3.2): implementa o ArmazenamentoGateway com o SDK oficial.
// Os ficheiros PRIVADO sobem como "authenticated" e só se abrem por URL assinada.
import { v2 as cloudinary } from 'cloudinary';

const VALIDADE_URL_PRIVADA_S = 5 * 60;
const tipoEntrega = (privado) => (privado ? 'authenticated' : 'upload');

export function criarCloudinaryStorage({ cloudName, apiKey, apiSecret, pasta }) {
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });

  return {
    // O PDF também sobe como "image": o Cloudinary trata-o assim e gera a URL de download.
    carregar(buffer, { privado }) {
      return new Promise((resolve, reject) => {
        const envio = cloudinary.uploader.upload_stream(
          { folder: pasta, resource_type: 'image', type: tipoEntrega(privado) },
          (erro, resultado) => (erro ? reject(erro) : resolve({ publicId: resultado.public_id })),
        );
        envio.end(buffer);
      });
    },

    async apagar(publicId, { privado }) {
      await cloudinary.uploader.destroy(publicId, {
        resource_type: 'image', type: tipoEntrega(privado), invalidate: true,
      });
    },

    urlAcesso(publicId, { privado, formato }) {
      if (!privado) return cloudinary.url(publicId, { resource_type: 'image', format: formato, secure: true });
      return cloudinary.utils.private_download_url(publicId, formato, {
        resource_type: 'image',
        type: 'authenticated',
        expires_at: Math.floor(Date.now() / 1000) + VALIDADE_URL_PRIVADA_S,
      });
    },
  };
}
