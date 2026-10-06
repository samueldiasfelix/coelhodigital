import fs from 'node:fs';
import path from 'node:path';

import { generateUseCasesIndex } from './lib/module-index.ts';
import { MODULES_DIR } from './lib/paths.ts';
import {
	toCamelCase,
	toKebabCase,
	toModuleSegments,
	toPascalCase,
} from './lib/utils.ts';

/**
 * Cria um use-case em `src/modules/<module>/use-cases/<nome>.use-case.ts` e
 * ressincroniza o barrel do módulo. O módulo precisa existir. A função exportada
 * segue a convenção `<nome><Entidade>` (ex.: `gen use-case user archive` →
 * `archiveUser`).
 */
export function createUseCase(rawModule: string, rawName: string): void {
	if (!rawModule || !rawName) {
		throw new Error('Uso: npm run gen use-case <module> <função>');
	}

	const segments = toModuleSegments(rawModule);
	const moduleName = segments.join('/');
	const moduleDir = path.join(MODULES_DIR, ...segments);
	const useCasesDir = path.join(moduleDir, 'use-cases');

	if (!fs.existsSync(moduleDir)) {
		throw new Error(
			`O módulo "${moduleName}" não existe. Crie-o com: npm run gen module ${moduleName}`,
		);
	}

	const fileBase = toKebabCase(rawName);
	// Sufixo vem do último segmento: `auth/login` + `verify` → `verifyLogin`.
	const functionName = `${toCamelCase(rawName)}${toPascalCase(segments.at(-1) ?? '')}`;
	const filePath = path.join(useCasesDir, `${fileBase}.use-case.ts`);

	fs.mkdirSync(useCasesDir, { recursive: true });

	if (fs.existsSync(filePath)) {
		console.log(
			`Aviso: use-cases/${fileBase}.use-case.ts já existe. Nada foi sobrescrito.`,
		);
	} else {
		const content = `export async function ${functionName}() {
	throw new Error('${functionName} ainda não foi implementado.');
}
`;
		fs.writeFileSync(filePath, content, 'utf-8');
		console.log(`Use-case criado: ${path.relative(process.cwd(), filePath)}`);
	}

	if (generateUseCasesIndex(useCasesDir)) {
		console.log('Barrel de use-cases atualizado.');
	}
}
