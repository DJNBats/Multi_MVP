// Usar depois do requireAuth: requireOwner(Oferta, 'proprietarioId').
import { isValidObjectId } from 'mongoose';
import { AppError } from '#core/lib/AppError.js';

export const requireOwner = (Modelo, campo) => async (req, _res, next) => {
  const recurso = isValidObjectId(req.params.id) ? await Modelo.findById(req.params.id) : null;
  
  if (!recurso) return next(new AppError(404, 'Recurso não encontrado'));
  
  if (String(recurso[campo]) !== req.user.id) return next(new AppError(403, 'Acesso negado'));
  
  req.recurso = recurso;
  next();
};