// client/src/modules/alojamento/index.ts — contrato do módulo Alojamento (guião, secção 4.1).
// Rotas sem «papeis» são públicas (o visitante pesquisa sem conta).
import { lazy } from 'react';
import { House } from 'lucide-react';
import type { ModuloFrontend } from '@core/types';

const AlojamentoPage = lazy(() => import('./pages/AlojamentoPage'));

const modulo: ModuloFrontend = {
  id: 'alojamento',
  nome: 'Alojamento',
  descricao: 'Quartos e casas perto da escola',
  icone: House,
  rota: '/alojamento',
  rotas: [{ index: true, Component: AlojamentoPage }],
};

export default modulo;
