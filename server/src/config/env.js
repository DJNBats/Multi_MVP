// Lê e valida as variáveis de ambiente no arranque (guião, secção 10.1).
// Em produção, MONGODB_URI e JWT_SECRET são obrigatórias: se faltarem, a API não arranca.
import { z } from 'zod';

const producao = process.env.NODE_ENV === 'production';
const obrigatoria = producao ? z.string().min(1) : z.string().optional();

const esquema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  MONGODB_URI: obrigatoria,
  MONGODB_DB: z.string().default('plataforma'),
  JWT_SECRET: obrigatoria,
  JWT_EXPIRES_IN: z.string().default('8h'),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  // Ficheiros (core/files). Sem as três, a API arranca e /api/files responde 503.
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  CLOUDINARY_FOLDER: z.string().default('gp4ano'),
  // Email (core/lib/email). Sem chave: em casa o email aparece na consola; em produção, /forgot responde 503.
  EMAIL_PROVIDER: z.enum(['brevo', 'resend']).default('brevo'),
  EMAIL_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
});

const resultado = esquema.safeParse(process.env);
if (!resultado.success) {
  const faltam = resultado.error.issues.map((i) => i.path.join('.')).join(', ');
  throw new Error(`Variáveis de ambiente inválidas ou em falta: ${faltam}`);
}

export const env = resultado.data;
