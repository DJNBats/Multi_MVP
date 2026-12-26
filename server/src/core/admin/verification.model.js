// Verificacao da modelação (diagramas 2.2 e 4.1): o pedido fica PENDENTE até alguém decidir.
import mongoose from 'mongoose';

export const TIPOS_VERIFICACAO = ['VALIDACAO_EMPRESA', 'EMAIL_INSTITUCIONAL'];
export const ESTADOS_VERIFICACAO = ['PENDENTE', 'VERIFICADA', 'REJEITADA', 'EXPIRADA'];

const verificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tipo: { type: String, enum: TIPOS_VERIFICACAO, required: true },
    estado: { type: String, enum: ESTADOS_VERIFICACAO, default: 'PENDENTE' },
    prazo: Date,
    decididaEm: Date,
    decididaPorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    motivo: String,
  },
  { timestamps: true },
);

verificationSchema.index({ userId: 1, tipo: 1 });
verificationSchema.index({ estado: 1 });

export default mongoose.model('Verification', verificationSchema, 'verifications');
