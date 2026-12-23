import AuditLog from './auditLog.model.js';

export function registarAcao(atorId, acao) {
  return AuditLog.create({ atorId, acao, alvoTipo: 'User', alvoId: atorId });
}