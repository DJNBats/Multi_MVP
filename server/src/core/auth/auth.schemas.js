import { z } from 'zod';
import { PAPEIS_REGISTO } from '#core/lib/roles.js';

const email = z.string().trim().toLowerCase().pipe(z.email('Email inválido'));
// O bcrypt só usa os primeiros 72 bytes.
const password = z
  .string()
  .min(8, 'Mínimo de 8 caracteres')
  .refine((p) => Buffer.byteLength(p) <= 72, 'Palavra-passe demasiado longa');

export const registoBody = z.strictObject({
  nome: z.string().trim().min(2).max(100),
  email,
  password,
  papel: z.enum(PAPEIS_REGISTO),
  aceitaTermos: z.literal(true, 'É obrigatório aceitar os termos'),
});

export const loginBody = z.strictObject({ email, password: z.string().min(1) });

export const forgotBody = z.strictObject({ email });

// 32 bytes em base64url dão 43 caracteres.
export const resetBody = z.strictObject({
  token: z.string().min(32).max(128),
  nova: password,
});
