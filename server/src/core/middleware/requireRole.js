// Usar depois do requireAuth: requireRole('PROPRIETARIO').
import { AppError } from '#core/lib/AppError.js';

export const requireRole =
  (...papeis) =>
  (req, _res, next) =>
    next(papeis.includes(req.user?.papel) ? undefined : new AppError(403, 'Acesso negado'));