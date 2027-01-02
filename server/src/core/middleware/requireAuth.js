import User from '#core/users/user.model.js';
import { COOKIE, lerToken } from '#core/auth/auth.cookie.js';
import { AppError } from '#core/lib/AppError.js';

export async function requireAuth(req, _res, next) {
  
  const token = req.cookies?.[COOKIE];
  
  if (!token) return next(new AppError(401, 'Sessão inválida'));
  
  let dados;

  try {
    dados = lerToken(token);
  } catch {
    return next(new AppError(401, 'Sessão inválida'));
  }

  // Ler a conta em cada pedido: bloquear ou eliminar tem efeito imediato.
  const user = await User.findById(dados.sub);
  if (user?.estado !== 'ATIVA') return next(new AppError(401, 'Sessão inválida'));
  // Sessões de antes de uma redefinição da palavra-passe (tokens antigos não têm v: contam como 0).
  if ((dados.v ?? 0) !== (user.sessaoVersao ?? 0)) return next(new AppError(401, 'Sessão inválida'));
  
  req.user = user;
  
  next();
}