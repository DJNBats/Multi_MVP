// Usar depois do requireAuth e do requireRole('EMPRESA'): só deixa passar empresas validadas.
import { empresaValidada } from '#core/admin/verification.service.js';
import { AppError } from '#core/lib/AppError.js';

export async function requireEmpresaValidada(req, _res, next) {
  if (await empresaValidada(req.user._id)) return next();
  next(new AppError(403, 'Empresa ainda não validada pelo Administrador'));
}
