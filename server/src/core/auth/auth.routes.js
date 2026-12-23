import { Router } from 'express';
import * as ctrl from './auth.controller.js';
import { registoBody, loginBody } from './auth.schemas.js';
import { validate } from '#core/middleware/validate.js';
import { loginLimiter } from '#core/middleware/rateLimit.js';

const router = Router();
router.post('/register', validate({ body: registoBody }), ctrl.registar);
router.post('/login', loginLimiter, validate({ body: loginBody }), ctrl.entrar);
router.post('/logout', ctrl.sair);

export default router;