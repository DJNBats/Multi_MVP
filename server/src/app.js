// server/src/app.js  (NÚCLEO) — middlewares globais, /api/health e montagem dos módulos.
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import modules from './modules.js';
import authRoutes from '#core/auth/auth.routes.js';
import usersRoutes from '#core/users/users.routes.js';
import filesRoutes from '#core/files/files.routes.js';
import { notFound, errorHandler } from '#core/middleware/index.js';
import { estadoBaseDeDados } from '#config/db.js';

const app = express();
// Atrás do proxy do Render: sem isto o req.ip é o do proxy.
app.set('trust proxy', 1);
app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Responde sempre 200 (o Render usa-a para saber se a API está viva); o estado da base vai no corpo.
app.get('/api/health', (_req, res) => res.json({ ok: true, baseDeDados: estadoBaseDeDados() }));

app.use('/api/auth', authRoutes);
app.use('/api/me', usersRoutes);
app.use('/api/files', filesRoutes);
// Fase 1 (equipa do núcleo), por ligar:
// app.use('/api/admin', adminRoutes);

for (const m of modules) app.use(m.prefixo, m.router);

app.use(notFound);
app.use(errorHandler);

export default app;