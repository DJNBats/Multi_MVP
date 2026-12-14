// client/src/modules/estagios/index.js — contrato do módulo Estágios (guião, secção 4.1).
// Rotas sem «papeis» são públicas (o visitante pesquisa sem conta).
// Papéis: ESTUDANTE, PROPRIETARIO, EMPRESA, ADMINISTRADOR.
import { lazy } from 'react';

const EstagiosPage = lazy(() => import('./pages/EstagiosPage.jsx'));

export default {
  id: 'estagios',
  nome: 'Estágios',
  descricao: 'Vagas de estágio em empresas validadas',
  icone: '/icons/estagios.svg',
  rota: '/estagios',
  rotas: [
    { index: true, Component: EstagiosPage },
  ],
};
