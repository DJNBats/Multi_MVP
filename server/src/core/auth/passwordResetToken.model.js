// TokenRecuperacao (modelação 2.1 e 2.3, NC08): válido 1 hora e de uso único.
// Na base fica só o hash SHA-256 do token; o índice TTL apaga os expirados sozinho.
import mongoose from 'mongoose';

const tokenSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiraEm: { type: Date, required: true },
    usadoEm: Date,
  },
  { timestamps: true },
);

tokenSchema.index({ expiraEm: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('PasswordResetToken', tokenSchema, 'password_reset_tokens');
