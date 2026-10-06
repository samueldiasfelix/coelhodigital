import fs from 'node:fs';
import path from 'node:path';

import { generateUseCasesIndex } from './lib/module-index.ts';
import { buildModuleFiles } from './lib/module-templates.ts';
import { MODULES_DIR } from './lib/paths.ts';
import { toModuleSegments } from './lib/utils.ts';

/**
 * Cria a estrutura completa de um módulo Fastify em `src/modules/<nome>/`
 * (routes, controller, repository, schema, types, errors e use-cases). Falha se
 * o módulo já existir.
 *
 * Aceita caminhos aninhados (`auth/login`): o autoload transforma a hierarquia
 * de diretórios em prefixo de rota, então o módulo responde em `/auth/login`.
 */
export function createModule(rawName: string): void {
	const segments = toModuleSegments(rawName);
	const entityName = segments.at(-1);

	if (!entityName) {
		throw new Error(
			'Defina o nome do módulo. Exemplo: npm run gen module products',
		);
	}

	const moduleName = segments.join('/');
	const moduleDir = path.join(MODULES_DIR, ...segments);

	if (fs.existsSync(moduleDir)) {
		throw new Error(`O módulo "${moduleName}" já existe em ${moduleDir}`);
	}

	const files = buildModuleFiles({ moduleName, entityName });

	for (const [relativePath, content] of Object.entries(files)) {
		const filePath = path.join(moduleDir, relativePath);
		fs.mkdirSync(path.dirname(filePath), { recursive: true });
		fs.writeFileSync(filePath, content, 'utf-8');
	}

	generateUseCasesIndex(path.join(moduleDir, 'use-cases'));

	console.log(`Módulo criado: ${path.relative(process.cwd(), moduleDir)}`);
}
