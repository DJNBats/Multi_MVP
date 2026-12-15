// client/src/modules.ts  (NÚCLEO) — uma linha por módulo.
import type { ModuloFrontend } from '@core/types';
import alojamento from './modules/alojamento';
import estagios from './modules/estagios';

const modules: ModuloFrontend[] = [alojamento, estagios];
export default modules;
