import { Router } from 'express';
import * as ctrl from './auth.controller.js';
import { registoBody, loginBody, forgotBody, resetBody } from './auth.schemas.js';
import { validate } from '#core/middleware/validate.js';
import { loginLimiter, recuperacaoLimiter, redefinicaoLimiter } from '#core/middleware/rateLimit.js';

const router = Router();
router.post('/register', validate({ body: registoBody }), ctrl.registar);
router.post('/login', loginLimiter, validate({ body: loginBody }), ctrl.entrar);
router.post('/logout', ctrl.sair);
router.post('/forgot', recuperacaoLimiter, validate({ body: forgotBody }), ctrl.pedirRecuperacao);
router.post('/reset', redefinicaoLimiter, validate({ body: resetBody }), ctrl.redefinir);

export default router;