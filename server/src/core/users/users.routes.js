import { Router } from 'express';
import * as ctrl from './users.controller.js';
import { atualizarBody, eliminarBody } from './users.schemas.js';
import { validate, requireAuth } from '#core/middleware/index.js';
import { passwordLimiter } from '#core/middleware/rateLimit.js';

const router = Router();

router.use(requireAuth);
router.get('/', ctrl.obter);
router.patch('/', validate({ body: atualizarBody }), ctrl.atualizar);
router.delete('/', passwordLimiter, validate({ body: eliminarBody }), ctrl.eliminar);

export default router;