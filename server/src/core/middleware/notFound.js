import { AppError } from '#core/lib/AppError.js';

export function notFound(req, _res, next) {
  next(new AppError(404, `Rota não encontrada: ${req.method} ${req.originalUrl}`));
}
