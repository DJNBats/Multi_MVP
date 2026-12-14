// Ligação ao MongoDB Atlas (uma base por ambiente).
import mongoose from 'mongoose';

export async function ligarBaseDeDados(uri) {
  if (!uri) {
    console.warn('MONGODB_URI vazio: a API arranca sem base de dados (só para a Fase 0).');
    return;
  }
  await mongoose.connect(uri);
  console.log('MongoDB ligado');
}
