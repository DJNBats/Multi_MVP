import mongoose from 'mongoose';
import { PAPEIS, ESTADOS } from '#core/lib/roles.js';

const userSchema = new mongoose.Schema(
  {
    nome: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    papel: { type: String, enum: PAPEIS, required: true },
    estado: { type: String, enum: ESTADOS, default: 'ATIVA' },
    telefone: String,
    ilha: String,
    concelho: String,
    termosVersao: { type: String, required: true },
    termosAceitesEm: { type: Date, required: true },
    ultimoLoginEm: Date,
    // Sobe quando a palavra-passe é redefinida: as sessões com outra versão deixam de valer.
    sessaoVersao: { type: Number, default: 0 },
  },
  { timestamps: true },
);

userSchema.index({ papel: 1, estado: 1 });

// O que pode sair da API.
userSchema.methods.perfilPublico = function perfilPublico() {
  const { nome, email, papel, telefone, ilha, concelho } = this;
  return { id: this.id, nome, email, papel, telefone, ilha, concelho };
};

export default mongoose.model('User', userSchema, 'users');