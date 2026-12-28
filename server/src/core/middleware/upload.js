// upload: recebe um ficheiro em memória no campo «ficheiro» (multer). O files.service
// confirma depois o tipo real e o limite da finalidade (2 MB imagens, 5 MB PDF).
import multer from 'multer';
import { AppError } from '#core/lib/AppError.js';

const MB = 1024 * 1024;
const receber = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * MB, files: 1 } }).single('ficheiro');

export function upload(req, res, next) {
  receber(req, res, (erro) => {
    if (!erro) return next();
    if (erro instanceof multer.MulterError) {
      const mensagem = erro.code === 'LIMIT_FILE_SIZE' ? 'Ficheiro acima de 5 MB' : 'Envia um só ficheiro no campo «ficheiro»';
      return next(new AppError(400, mensagem));
    }
    next(erro);
  });
}
