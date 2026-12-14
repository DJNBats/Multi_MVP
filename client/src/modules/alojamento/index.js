// client/src/modules/alojamento/index.js — contrato do módulo Alojamento (guião, secção 4.1).
// Rotas sem «papeis» são públicas (o visitante pesquisa sem conta).
// Papéis: ESTUDANTE, PROPRIETARIO, EMPRESA, ADMINISTRADOR.
import { lazy } from 'react';

const AlojamentoPage = lazy(() => import('./pages/AlojamentoPage.jsx'));

export default {
  id: 'alojamento',
  nome: 'Alojamento',
  descricao: 'Quartos e casas perto da escola',
  icone: '/icons/alojamento.svg',
  rota: '/alojamento',
  rotas: [
    { index: true, Component: AlojamentoPage },
  ],
};
