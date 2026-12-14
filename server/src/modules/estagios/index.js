// server/src/modules/estagios/index.js — contrato do módulo Estágios (guião, secção 4.2).
// Fase 2: juntar aqui os routers de routes/ (ex.: router.use('/ofertas', ofertaRoutes)).
import { Router } from 'express';

const router = Router();
router.get('/', (_req, res) => res.json({ modulo: 'estagios', estado: 'em construção' }));

export default { id: 'estagios', prefixo: '/api/estagios', router };
