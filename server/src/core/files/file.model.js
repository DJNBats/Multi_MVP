// Ficheiro da modelação (diagramas 2.2 e 4.2): o conteúdo fica no Cloudinary, aqui só os metadados.
import mongoose from 'mongoose';

export const FINALIDADES = ['FOTO_PERFIL', 'CV', 'FOTO_ANUNCIO', 'DOCUMENTO'];
export const TIPOS_FICHEIRO = ['IMAGEM', 'PDF'];
export const VISIBILIDADES = ['PUBLICO', 'PRIVADO'];

const fileSchema = new mongoose.Schema(
  {
    donoId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    finalidade: { type: String, enum: FINALIDADES, required: true },
    tipo: { type: String, enum: TIPOS_FICHEIRO, required: true },
    mimeType: { type: String, required: true },
    tamanhoBytes: { type: Number, required: true },
    publicId: { type: String, required: true, unique: true },
    visibilidade: { type: String, enum: VISIBILIDADES, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

fileSchema.index({ donoId: 1 });
// Uma só foto de perfil por conta.
fileSchema.index(
  { donoId: 1, finalidade: 1 },
  { unique: true, partialFilterExpression: { finalidade: 'FOTO_PERFIL' } },
);

fileSchema.methods.metadados = function metadados() {
  const { finalidade, tipo, mimeType, tamanhoBytes, visibilidade, createdAt } = this;
  return { id: this.id, donoId: String(this.donoId), finalidade, tipo, mimeType, tamanhoBytes, visibilidade, criadoEm: createdAt };
};

export default mongoose.model('File', fileSchema, 'files');
