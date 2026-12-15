// Papéis da modelação do núcleo (enumeração Papel).
export const PAPEIS = {
  ESTUDANTE: 'ESTUDANTE',
  PROPRIETARIO: 'PROPRIETARIO',
  EMPRESA: 'EMPRESA',
  ADMINISTRADOR: 'ADMINISTRADOR',
} as const;

export type Papel = (typeof PAPEIS)[keyof typeof PAPEIS];
