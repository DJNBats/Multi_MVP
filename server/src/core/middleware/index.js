// Middlewares do núcleo que os módulos podem usar (guião, Tabela 2).
// Fase 1: requireAuth, requireRole, requireOwner, upload e rateLimit.
export { validate } from './validate.js';
export { notFound } from './notFound.js';
export { errorHandler } from './errorHandler.js';
