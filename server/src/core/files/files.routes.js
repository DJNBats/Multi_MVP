import { Router } from 'express';
import * as ctrl from './files.controller.js';
import { carregarBody } from './files.schemas.js';
import { validate, requireAuth, upload } from '#core/middleware/index.js';

const router = Router();

router.use(requireAuth);
router.post('/', upload, validate({ body: carregarBody }), ctrl.carregar);
router.get('/:id', ctrl.abrir);
router.delete('/:id', ctrl.eliminar);

export default router;
