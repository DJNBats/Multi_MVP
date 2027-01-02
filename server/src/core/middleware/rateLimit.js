// 5 tentativas falhadas em 15 minutos, por IP e email.
import { rateLimit, ipKeyGenerator } from 'express-rate-limit';

const limitar = (chave, { limite = 5, contarSucessos = false } = {}) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: limite,
    skipSuccessfulRequests: !contarSucessos,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: chave,
    message: { erro: 'Demasiadas tentativas. Tente mais tarde.' },
  });

const ipEmail = (req) => `${ipKeyGenerator(req.ip)}|${String(req.body?.email).trim().toLowerCase()}`;

export const loginLimiter = limitar(ipEmail);

// Recuperação: a resposta é sempre 200, por isso contam todos os pedidos (5 em 15 min).
export const recuperacaoLimiter = limitar(ipEmail, { contarSucessos: true });

// Redefinição: 10 tentativas falhadas em 15 minutos, por IP.
export const redefinicaoLimiter = limitar((req) => ipKeyGenerator(req.ip), { limite: 10 });

// Para rotas com sessão que voltam a pedir a palavra-passe.
export const passwordLimiter = limitar((req) => req.user.id);