import fs from 'node:fs';
import path from 'node:path';

import { SCHEMAS_DIR } from './lib/paths.ts';
import { generateSchemaIndex } from './lib/schema-index.ts';
import { buildSchemaFile } from './lib/schema-template.ts';

/**
 * Cria um schema Drizzle em `src/infra/database/schemas/` e ressincroniza o barrel.
 * Não sobrescreve um schema existente — apenas garante que o index continue correto.
 */
export function createSchema(rawName: string): void {
	if (!rawName) {
		throw new Error(
			'Defina o nome do schema. Exemplo: npm run gen schema users',
		);
	}

	const { fileName, content } = buildSchemaFile(rawName);
	const filePath = path.join(SCHEMAS_DIR, fileName);

	fs.mkdirSync(SCHEMAS_DIR, { recursive: true });

	if (fs.existsSync(filePath)) {
		console.log(`Aviso: ${fileName} já existe. Nada foi sobrescrito.`);
	} else {
		fs.writeFileSync(filePath, content, 'utf-8');
		console.log(`Schema criado: ${path.relative(process.cwd(), filePath)}`);
	}

	if (generateSchemaIndex()) {
		console.log('Barrel de schemas atualizado.');
	}
}
