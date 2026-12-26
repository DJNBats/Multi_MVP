import bcrypt from 'bcryptjs';
import User from '#core/users/user.model.js';
import { registarAcao } from '#core/audit/audit.service.js';
import { pedirValidacaoEmpresa } from '#core/admin/verification.service.js';
import { AppError } from '#core/lib/AppError.js';

const CUSTO = 12;
const VERSAO_TERMOS = '1.0';
// Usado quando o email não existe, para a resposta demorar o mesmo.
const HASH_FALSO = bcrypt.hashSync('conta-inexistente', CUSTO);

export async function registar({ nome, email, password, papel }) {
  const passwordHash = await bcrypt.hash(password, CUSTO);
  try {
    const user = await User.create({
      nome,
      email,
      passwordHash,
      papel,
      termosVersao: VERSAO_TERMOS,
      termosAceitesEm: new Date(),
    });
    await registarAcao(user._id, 'CONTA_CRIADA');
    if (papel === 'EMPRESA') {
      await pedirValidacaoEmpresa(user._id);
      await registarAcao(user._id, 'VALIDACAO_EMPRESA_PEDIDA');
    }
    return user;
  } catch (err) {
    // 11000: o índice único do email recusou (também apanha registos simultâneos).
    if (err.code === 11000) throw new AppError(409, 'Email já registado');
    throw err;
  }
}

export async function autenticar({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const certa = await bcrypt.compare(password, user?.passwordHash ?? HASH_FALSO);
  if (!user || !certa) throw new AppError(401, 'Email ou palavra-passe inválidos');
  if (user.estado !== 'ATIVA') throw new AppError(403, 'Conta bloqueada ou eliminada');
  user.ultimoLoginEm = new Date();
  await user.save();
  await registarAcao(user._id, 'SESSAO_INICIADA');
  return user;
}
