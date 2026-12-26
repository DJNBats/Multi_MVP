import AuditLog from './auditLog.model.js';

// Sem alvo, a ação é sobre a própria conta do ator.
export function registarAcao(atorId, acao, alvo = { tipo: 'User', id: atorId }) {
  return AuditLog.create({ atorId, acao, alvoTipo: alvo.tipo, alvoId: alvo.id });
}
