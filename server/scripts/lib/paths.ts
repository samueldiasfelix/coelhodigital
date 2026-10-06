import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Caminhos do projeto resolvidos uma única vez, a partir da localização deste
 * arquivo (`scripts/lib/`), para que os scripts funcionem independentemente do
 * diretório de trabalho de onde `npm run gen` é chamado.
 */
const LIB_DIR = path.dirname(fileURLToPath(import.meta.url));

export const PROJECT_ROOT = path.resolve(LIB_DIR, '..', '..');
export const SRC_DIR = path.join(PROJECT_ROOT, 'src');
export const SCHEMAS_DIR = path.join(SRC_DIR, 'infra', 'database', 'schemas');
export const SCHEMAS_INDEX = path.join(SCHEMAS_DIR, 'index.ts');
export const MODULES_DIR = path.join(SRC_DIR, 'modules');
