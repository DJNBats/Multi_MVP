// Papeis e estados da modelacao do nucleo.
export const PAPEIS = ['ESTUDANTE', 'PROPRIETARIO', 'EMPRESA', 'ADMINISTRADOR'];

// A EMPRESA regista-se sozinha, mas fica com a validação PENDENTE até o Administrador decidir.
// O ADMINISTRADOR nunca se regista: a conta é criada na instalação.
export const PAPEIS_REGISTO = ['ESTUDANTE', 'PROPRIETARIO', 'EMPRESA'];
export const ESTADOS = ['ATIVA', 'BLOQUEADA', 'ELIMINADA'];
