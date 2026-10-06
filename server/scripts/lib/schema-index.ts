import fs from 'node:fs';

import { buildBarrelContent, writeBarrelIfChanged } from './barrel.ts';
import { SCHEMAS_DIR, SCHEMAS_INDEX } from './paths.ts';

const SCHEMA_INDEX_HEADER = [
	'// Arquivo gerado automaticamente. Não edite manualmente.',
	'// Execute `npm run gen index schema` para atualizar.',
].join('\n');

/**
 * Reescreve o barrel de schemas (`src/infra/database/schemas/index.ts`) apenas quando
 * o conteúdo muda. Retorna `true` se o arquivo foi (re)escrito.
 */
export function generateSchemaIndex(): boolean {
	if (!fs.existsSync(SCHEMAS_DIR)) {
		return false;
	}

	const content = buildBarrelContent(SCHEMAS_DIR, SCHEMA_INDEX_HEADER);
	return writeBarrelIfChanged(SCHEMAS_INDEX, content);
}
