// strictObject: papel, estado e email são recusados com 400.
import { z } from 'zod';

const texto = z.string().trim().max(100);

export const atualizarBody = z
  .strictObject({ nome: texto.min(2), telefone: texto, ilha: texto, concelho: texto })
  .partial()
  .refine((d) => Object.keys(d).length > 0, 'Nada para atualizar');

export const eliminarBody = z.strictObject({ password: z.string().min(1) });