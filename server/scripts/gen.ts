import { createModule } from './create-module.ts';
import { createSchema } from './create-schema.ts';
import { createUseCase } from './create-use-case.ts';
import { generateAllUseCasesIndexes } from './lib/module-index.ts';
import { generateSchemaIndex } from './lib/schema-index.ts';

/**
 * Regenera barrels. Sem alvo, cobre schemas e use-cases; com alvo, apenas um deles.
 */
function runIndex(target?: string): void {
	const normalized = target?.toLowerCase();

	if (normalized && normalized !== 'schema' && normalized !== 'module') {
		throw new Error(
			`Alvo de index "${target}" inválido. Use "schema", "module" ou nenhum.`,
		);
	}

	if (!normalized || normalized === 'schema') {
		console.log(
			generateSchemaIndex()
				? 'Barrel de schemas atualizado.'
				: 'Barrel de schemas já estava sincronizado.',
		);
	}

	if (!normalized || normalized === 'module') {
		const updated = generateAllUseCasesIndexes();
		console.log(
			updated.length > 0
				? `Barrels de use-cases atualizados: ${updated.join(', ')}.`
				: 'Barrels de use-cases já estavam sincronizados.',
		);
	}
}

/**
 * Router do CLI de scaffolding. Cada comando é uma função pura importada dos
 * scripts irmãos — nada de subprocessos, então caminhos com espaços (como
 * "Visual Studio Code") funcionam sem escaping.
 */
const commands: Record<string, (args: string[]) => void> = {
	schema: ([name]) => createSchema(name ?? ''),
	module: ([name]) => createModule(name ?? ''),
	'use-case': ([module, name]) => createUseCase(module ?? '', name ?? ''),
	index: ([target]) => runIndex(target),
};

function showHelp(): void {
	console.log('Uso: npm run gen <tipo> <args>\n');
	console.log('Tipos disponíveis:');
	console.log(
		'  schema <nome>              Cria um schema Drizzle e ressincroniza o index',
	);
	console.log(
		'  module <nome>              Cria a estrutura de um módulo Fastify',
	);
	console.log(
		'  use-case <module> <nome>   Cria um use-case e ressincroniza o barrel',
	);
	console.log(
		'  index [schema|module]      Regenera barrels (sem alvo: ambos)\n',
	);
	console.log('Exemplos:');
	console.log('  npm run gen schema users');
	console.log('  npm run gen use-case users archive');
	console.log('  npm run gen index module');
}

function main(): void {
	const [type, ...args] = process.argv.slice(2);

	if (!type) {
		showHelp();
		return;
	}

	const command = commands[type.toLowerCase()];

	if (!command) {
		console.error(`Erro: tipo de comando "${type}" não reconhecido.\n`);
		showHelp();
		process.exitCode = 1;
		return;
	}

	try {
		command(args);
	} catch (error) {
		console.error(`Erro: ${error instanceof Error ? error.message : error}`);
		process.exitCode = 1;
	}
}

main();
