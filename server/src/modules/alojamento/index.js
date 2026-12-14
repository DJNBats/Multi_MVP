// server/src/modules/alojamento/index.js — contrato do módulo Alojamento (guião, secção 4.2).
// Fase 2: juntar aqui os routers de routes/ (ex.: router.use('/ofertas', ofertaRoutes)).
import { Router } from 'express';

const router = Router();
router.get('/', (_req, res) => res.json({ modulo: 'alojamento', estado: 'em construção' }));

export default { id: 'alojamento', prefixo: '/api/alojamento', router };
