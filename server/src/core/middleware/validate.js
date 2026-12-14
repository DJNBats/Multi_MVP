// validate({ body, params, query }) com esquemas Zod. Pedido inválido → 400.
import { AppError } from '#core/lib/AppError.js';

export function validate(esquemas) {
  return (req, _res, next) => {
    for (const parte of ['params', 'query', 'body']) {
      const esquema = esquemas[parte];
      if (!esquema) continue;
      const r = esquema.safeParse(req[parte]);
      if (!r.success) {
        return next(new AppError(400, 'Dados inválidos', r.error.issues.map((i) => ({
          campo: i.path.join('.'), mensagem: i.message,
        }))));
      }
      if (parte === 'body') req.body = r.data;
      else req.validado = { ...req.validado, [parte]: r.data };
    }
    next();
  };
}
