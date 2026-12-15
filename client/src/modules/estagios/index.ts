// client/src/modules/estagios/index.ts — contrato do módulo Estágios (guião, secção 4.1).
// Rotas sem «papeis» são públicas (o visitante pesquisa sem conta).
import { lazy } from 'react';
import { Briefcase } from 'lucide-react';
import type { ModuloFrontend } from '@core/types';

const EstagiosPage = lazy(() => import('./pages/EstagiosPage'));

const modulo: ModuloFrontend = {
  id: 'estagios',
  nome: 'Estágios',
  descricao: 'Vagas de estágio em empresas validadas',
  icone: Briefcase,
  rota: '/estagios',
  rotas: [{ index: true, Component: EstagiosPage }],
};

export default modulo;
