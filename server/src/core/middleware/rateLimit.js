// 5 tentativas falhadas em 15 minutos, por IP e email.
import { rateLimit, ipKeyGenerator } from 'express-rate-limit';

const limitar = (chave) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: chave,
    message: { erro: 'Demasiadas tentativas. Tente mais tarde.' },
  });

export const loginLimiter = limitar(
  (req) => `${ipKeyGenerator(req.ip)}|${String(req.body?.email).trim().toLowerCase()}`,
);

// Para rotas com sessão que voltam a pedir a palavra-passe.
export const passwordLimiter = limitar((req) => req.user.id);