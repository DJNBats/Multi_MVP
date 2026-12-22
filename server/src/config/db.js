// Ligação ao MongoDB Atlas com o Mongoose (uma base por ambiente).
// Nunca escrevas a MONGODB_URI nos logs: tem a password do utilizador da base de dados.
import mongoose from 'mongoose';

// mongoose.connection.readyState: 0 desligada, 1 ligada, 2 a ligar, 3 a desligar.
const ESTADOS = ['desligada', 'ligada', 'a ligar', 'a desligar'];

export function estadoBaseDeDados() {
  return ESTADOS[mongoose.connection.readyState] ?? 'desconhecido';
}

export async function ligarBaseDeDados(uri, dbName) {
  if (!uri) {
    console.warn('MONGODB_URI vazio: a API arranca sem base de dados.');
    return false;
  }

  mongoose.connection.on('disconnected', () => console.warn('MongoDB desligado'));
  mongoose.connection.on('reconnected', () => console.log('MongoDB ligado de novo'));

  try {
    await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 10_000 });
  } catch (err) {
    throw new Error(
      `Não foi possível ligar ao MongoDB (${err.name}). Verifica a MONGODB_URI, ` +
        'o utilizador e a password, e o acesso de rede no Atlas (docs/devops/mongodb-atlas.md).',
      { cause: err },
    );
  }

  const { host, name } = mongoose.connection;
  console.log(`MongoDB ligado: base "${name}" em ${host}`);
  return true;
}

export async function desligarBaseDeDados() {
  await mongoose.disconnect();
}
