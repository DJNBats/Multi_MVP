// Validação das empresas (RF-N06, C03). A decisão do Administrador fica na rota de administração.
import Verification from './verification.model.js';

const VALIDACAO_EMPRESA = 'VALIDACAO_EMPRESA';

export function pedirValidacaoEmpresa(userId) {
  return Verification.create({ userId, tipo: VALIDACAO_EMPRESA });
}

// Estado do pedido mais recente; null se a conta nunca pediu.
export async function estadoValidacaoEmpresa(userId) {
  const pedido = await Verification.findOne({ userId, tipo: VALIDACAO_EMPRESA }).sort({ createdAt: -1 });
  return pedido?.estado ?? null;
}

// Para o módulo Estágios: só uma empresa validada publica vagas.
export async function empresaValidada(userId) {
  return (await estadoValidacaoEmpresa(userId)) === 'VERIFICADA';
}

// Conta eliminada: o pedido sai da lista de empresas pendentes do Administrador.
export function fecharPedidosPendentes(userId) {
  return Verification.updateMany(
    { userId, tipo: VALIDACAO_EMPRESA, estado: 'PENDENTE' },
    { estado: 'EXPIRADA', motivo: 'Conta eliminada' },
  );
}
