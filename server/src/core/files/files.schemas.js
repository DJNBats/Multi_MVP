import { z } from 'zod';
import { FINALIDADES } from './file.model.js';

export const carregarBody = z.object({ finalidade: z.enum(FINALIDADES) }).strict();
