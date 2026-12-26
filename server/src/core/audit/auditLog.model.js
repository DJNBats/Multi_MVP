import mongoose from 'mongoose';

const auditSchema = new mongoose.Schema(
  {
    atorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    acao: { type: String, required: true },
    alvoTipo: String,
    alvoId: mongoose.Schema.Types.ObjectId,
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

auditSchema.index({ createdAt: 1 });
auditSchema.index({ alvoTipo: 1, alvoId: 1 });

export default mongoose.model('AuditLog', auditSchema, 'audit_logs');