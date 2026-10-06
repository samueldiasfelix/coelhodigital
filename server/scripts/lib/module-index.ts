import fs from 'node:fs';
import path from 'node:path';

import { buildBarrelContent, writeBarrelIfChanged } from './barrel.ts';
import { MODULES_DIR } from './paths.ts';

const USE_CASES_INDEX_HEADER = [
	'// Arquivo gerado automaticamente. Não edite manualmente.',
	'// Execute `npm run gen index module` para atualizar.',
].join('\n');

/**
 * Reescreve o barrel de use-cases de um módulo (`use-cases/index.ts`) apenas
 * quando o conteúdo muda. Retorna `true` se o arquivo foi (re)escrito.
 */
export function generateUseCasesIndex(useCasesDir: string): boolean {
	if (!fs.existsSync(useCasesDir)) {
		return false;
	}

	const content = buildBarrelContent(useCasesDir, USE_CASES_INDEX_HEADER);
	return writeBarrelIfChanged(path.join(useCasesDir, 'index.ts'), content);
}

/**
 * Regenera o `use-cases/index.ts` de todos os módulos em `src/modules/`,
 * descendo em módulos aninhados (`auth/login`). Retorna os caminhos dos
 * módulos cujo barrel mudou, relativos a `src/modules/`.
 */
export function generateAllUseCasesIndexes(): string[] {
	if (!fs.existsSync(MODULES_DIR)) {
		return [];
	}

	const updated: string[] = [];

	const walk = (dir: string, moduleName: string): void => {
		for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
			if (!entry.isDirectory()) {
				continue;
			}

			// `use-cases` é a pasta do próprio módulo, não um módulo aninhado.
			if (entry.name === 'use-cases') {
				if (generateUseCasesIndex(path.join(dir, 'use-cases'))) {
					updated.push(moduleName);
				}
				continue;
			}

			walk(
				path.join(dir, entry.name),
				moduleName ? `${moduleName}/${entry.name}` : entry.name,
			);
		}
	};

	walk(MODULES_DIR, '');

	return updated;
}
