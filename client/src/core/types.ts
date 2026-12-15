// Contrato que cada módulo do frontend cumpre (guião, secção 4.1).
import type { ComponentType } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { Papel } from './lib/roles';

export type { Papel };

export interface RotaModulo {
  /** Caminho relativo à rota do módulo; omitir na rota inicial (index). */
  path?: string;
  index?: boolean;
  Component: ComponentType;
  /** Sem papeis = rota pública (o visitante pesquisa sem conta). */
  papeis?: Papel[];
}

export interface ModuloFrontend {
  id: string;
  nome: string;
  descricao: string;
  icone: LucideIcon;
  rota: string;
  rotas: RotaModulo[];
}

export interface Utilizador {
  id: string;
  nome: string;
  email: string;
  papel: Papel;
}
