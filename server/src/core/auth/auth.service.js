import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { env } from '#config/env.js';
import User from '#core/users/user.model.js';
import PasswordResetToken from './passwordResetToken.model.js';
import { mensagemRecuperacao } from './recuperacao.email.js';
import { email as servicoEmail } from '#core/lib/email/index.js';
import { registarAcao } from '#core/audit/audit.service.js';
import { pedirValidacaoEmpresa } from '#core/admin/verification.service.js';
import { AppError } from '#core/lib/AppError.js';

const CUSTO = 12;
const VERSAO_TERMOS = '1.0';
// Usado quando o email não existe, para a resposta demorar o mesmo.
const HASH_FALSO = bcrypt.hashSync('conta-inexistente', CUSTO);
const VALIDADE_RECUPERACAO_MS = 60 * 60 * 1000;
const hashToken = (token) => createHash('sha256').update(token).digest('hex');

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

// Modelação 5.4. Sem conta ativa não faz nada: quem chama responde sempre o mesmo.
export async function pedirRecuperacao({ email }) {
  const gateway = servicoEmail(); // 503 em produção sem email configurado, antes de procurar a conta
  const user = await User.findOne({ email, estado: 'ATIVA' });
  if (!user) return;

  const token = randomBytes(32).toString('base64url');
  await PasswordResetToken.create({
    userId: user._id,
    tokenHash: hashToken(token),
    expiraEm: new Date(Date.now() + VALIDADE_RECUPERACAO_MS),
  });
  await registarAcao(user._id, 'RECUPERACAO_PEDIDA');

  const ligacao = `${env.CLIENT_URL}/recuperar/nova?token=${token}`;
  // Sem await: a resposta não espera pelo serviço de email, exista ou não a conta.
  gateway
    .enviar(mensagemRecuperacao({ para: user.email, nome: user.nome, ligacao }))
    .catch((err) => console.error(`Falha no email de recuperação: ${err.message}`));
}

// Uso único: o token é marcado como usado na mesma operação em que é encontrado.
export async function redefinir({ token, nova }) {
  const agora = new Date();
  const invalida = new AppError(400, 'Ligação inválida ou expirada');
  const registo = await PasswordResetToken.findOneAndUpdate(
    { tokenHash: hashToken(token), usadoEm: null, expiraEm: { $gt: agora } },
    { usadoEm: agora },
  );
  if (!registo) throw invalida;

  const user = await User.findById(registo.userId);
  if (user?.estado !== 'ATIVA') throw invalida;

  user.passwordHash = await bcrypt.hash(nova, CUSTO);
  // As sessões abertas antes da mudança deixam de valer (requireAuth compara a versão).
  user.sessaoVersao = (user.sessaoVersao ?? 0) + 1;
  await user.save();
  await PasswordResetToken.updateMany({ userId: user._id, usadoEm: null }, { usadoEm: agora });
  await registarAcao(user._id, 'PALAVRA_PASSE_REDEFINIDA');
}
