import bcrypt from 'bcryptjs';
import User from './user.model.js';
import { registarAcao } from '#core/audit/audit.service.js';
import { AppError } from '#core/lib/AppError.js';

// Para os módulos: so leitura e so o essencial.
export async function obterPerfilPublico(id) {
  const user = await User.findById(id);
  return user && { id: user.id, nome: user.nome, papel: user.papel };
}

export async function atualizarPerfil(user, dados) {
  user.set(dados);
  await user.save();
  await registarAcao(user._id, 'PERFIL_ATUALIZADO');
  return user;
}

// Eliminacao logica: nao deixa anuncios nem candidaturas orfaos.
export async function eliminarConta(user, password) {
  const { passwordHash } = await User.findById(user._id).select('+passwordHash');
  if (!(await bcrypt.compare(password, passwordHash))) {
    throw new AppError(400, 'Palavra-passe errada');
  }
  user.estado = 'ELIMINADA';
  await user.save();
  await registarAcao(user._id, 'CONTA_ELIMINADA');
}