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

/** Estado da validação de uma conta de Empresa pelo Administrador. */
export type EstadoValidacao = 'PENDENTE' | 'VERIFICADA' | 'REJEITADA' | 'EXPIRADA';

/** Papéis com registo aberto ao público (o Administrador não se regista). */
export type PapelRegisto = Exclude<Papel, 'ADMINISTRADOR'>;

/** Perfil da conta, como o devolvem GET /api/me e POST /api/auth/login. */
export interface Utilizador {
  id: string;
  nome: string;
  email: string;
  papel: Papel;
  telefone?: string;
  ilha?: string;
  concelho?: string;
  validacao?: EstadoValidacao;
}
