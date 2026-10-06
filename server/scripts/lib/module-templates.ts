import { toCamelCase, toPascalCase, toScreamingSnakeCase } from './utils.ts';

/**
 * Monta os arquivos de um módulo. As chaves são caminhos relativos à raiz do
 * módulo (`src/modules/<módulo>`); `use-cases/index.ts` é deixado de fora porque
 * é gerado por `generateUseCasesIndex`.
 *
 * Os stubs são intencionalmente mínimos: compilam sob o `tsconfig.json` estrito
 * do projeto (sem imports ou parâmetros não usados) e falham em runtime até
 * serem implementados.
 *
 * `policies/` e `mappers/` não são gerados de propósito — nascem só quando há
 * predicado ou conversão real para colocar dentro. Pasta vazia é ruído.
 */
export interface ModuleNames {
	/**
	 * Caminho do módulo em kebab-case; vira o prefixo da rota. Pode ser aninhado
	 * (`auth/login`), caso em que o prefixo é `/auth/login`.
	 */
	moduleName: string;
	/** Nome da entidade em kebab-case; vira o nome-base dos arquivos e identificadores. */
	entityName: string;
}

export function buildModuleFiles({
	moduleName,
	entityName,
}: ModuleNames): Record<string, string> {
	const Entity = toPascalCase(entityName);
	const entity = toCamelCase(entityName);
	const ENTITY = toScreamingSnakeCase(entityName);
	// Último segmento do módulo em PascalCase, para tags do Swagger e schemas de
	// lista (`users` → `Users`, `auth/login` → `Login`). Deriva de `entityName`,
	// e não de `moduleName`, porque este pode conter barras.
	const ModulePlural = toPascalCase(entityName);

	const notImplemented = (fn: string) =>
		`\tthrow new Error('${fn} ainda não foi implementado.');`;

	// Ordena os imports alfabeticamente. A ordem correta depende do nome da
	// entidade (ex.: `account…` vem antes de `create…`), por isso é calculada
	// aqui em vez de fixada no template.
	const sortedImports = (names: string[]) =>
		names
			.sort((a, b) => a.localeCompare(b))
			.map((name) => `\t${name},`)
			.join('\n');

	const schemaImports = sortedImports([
		`create${Entity}Schema`,
		`update${Entity}Schema`,
		`${entity}ResponseSchema`,
		`${entity}ParamsSchema`,
		`${entity}NotFoundResponseSchema`,
		`list${ModulePlural}QuerySchema`,
		`list${ModulePlural}ResponseSchema`,
		'messageResponseSchema',
	]);

	const typeSchemaImports = sortedImports([
		`create${Entity}Schema`,
		`update${Entity}Schema`,
		`${entity}ResponseSchema`,
	]);

	return {
		[`${entityName}.routes.ts`]: `import type { FastifyZodInstance } from '#/core/types/app';

import { ${entity}Controller } from './${entityName}.controller';
import {
${schemaImports}
} from './${entityName}.schema';

// O prefixo \`/${moduleName}\` é aplicado pelo autoload a partir do nome do módulo.
// Proteja rotas adicionando \`onRequest: [app.authenticate]\` ao objeto de opções.
export default async function ${entity}Routes(app: FastifyZodInstance) {
	app.post('/', {
		schema: {
			operationId: 'create${Entity}',
			tags: ['${ModulePlural}'],
			summary: 'Create a new ${entity}',
			description: 'Registers a new ${entity} into the system.',
			body: create${Entity}Schema,
			response: {
				201: ${entity}ResponseSchema.describe('${Entity} created successfully'),
			},
		},
		// onRequest: [app.authenticate],
		handler: ${entity}Controller.create,
	});

	app.get('/', {
		schema: {
			operationId: 'list${Entity}',
			tags: ['${ModulePlural}'],
			summary: 'List ${moduleName}',
			description: 'Retrieves a paginated or filtered list of ${moduleName}.',
			querystring: list${ModulePlural}QuerySchema,
			response: {
				200: list${ModulePlural}ResponseSchema.describe('List of ${moduleName}'),
			},
		},
		// onRequest: [app.authenticate],
		handler: ${entity}Controller.list,
	});

	app.get('/:id', {
		schema: {
			operationId: 'show${Entity}',
			tags: ['${ModulePlural}'],
			summary: 'Get ${entity} by ID',
			description: 'Retrieves the details of a specific ${entity}.',
			params: ${entity}ParamsSchema,
			response: {
				200: ${entity}ResponseSchema.describe('${Entity} details found'),
				404: ${entity}NotFoundResponseSchema.describe('${Entity} not found'),
			},
		},
		// onRequest: [app.authenticate],
		handler: ${entity}Controller.show,
	});

	app.patch('/:id', {
		schema: {
			operationId: 'update${Entity}',
			tags: ['${ModulePlural}'],
			summary: 'Update ${entity}',
			description: 'Updates specific fields of an existing ${entity}.',
			params: ${entity}ParamsSchema,
			body: update${Entity}Schema,
			response: {
				200: ${entity}ResponseSchema.describe('${Entity} updated successfully'),
				404: ${entity}NotFoundResponseSchema.describe('${Entity} not found'),
			},
		},
		// onRequest: [app.authenticate],
		handler: ${entity}Controller.update,
	});

	app.delete('/:id', {
		schema: {
			operationId: 'delete${Entity}',
			tags: ['${ModulePlural}'],
			summary: 'Delete ${entity}',
			description: 'deletes a ${entity} from the system.',
			params: ${entity}ParamsSchema,
			response: {
				200: messageResponseSchema.describe('${Entity} deleted successfully'),
				404: ${entity}NotFoundResponseSchema.describe('${Entity} not found'),
			},
		},
		// onRequest: [app.authenticate],
		handler: ${entity}Controller.delete,
	});
}
`,

		[`${entityName}.controller.ts`]: `import type { FastifyReply, FastifyRequest } from 'fastify';

// TODO: importe os use-cases de './use-cases/index.js' ao implementar.

export const ${entity}Controller = {
	async list(_request: FastifyRequest, reply: FastifyReply) {
		return reply.status(501).send({ message: 'Não implementado' });
	},

	async show(_request: FastifyRequest, reply: FastifyReply) {
		return reply.status(501).send({ message: 'Não implementado' });
	},

	async create(_request: FastifyRequest, reply: FastifyReply) {
		return reply.status(501).send({ message: 'Não implementado' });
	},

	async update(_request: FastifyRequest, reply: FastifyReply) {
		return reply.status(501).send({ message: 'Não implementado' });
	},

	async delete(_request: FastifyRequest, reply: FastifyReply) {
		return reply.status(501).send({ message: 'Não implementado' });
	},
};
`,

		[`${entityName}.repository.ts`]: `// TODO: importe \`db\` de '#/core/database/client' e a tabela de '#/core/database/schema'.

/** Camada de acesso a dados do módulo \`${moduleName}\`. */
export const ${entity}Repository = {
	async findMany() {
${notImplemented(`${entity}Repository.findMany`)}
	},

	async findById(_id: string) {
${notImplemented(`${entity}Repository.findById`)}
	},

	async create(_data: unknown) {
${notImplemented(`${entity}Repository.create`)}
	},

	async update(_id: string, _data: unknown) {
${notImplemented(`${entity}Repository.update`)}
	},

	async delete(_id: string) {
${notImplemented(`${entity}Repository.delete`)}
	},
};
`,

		[`${entityName}.schema.ts`]: `import { z } from 'zod';

// A rota importa apenas deste arquivo; schemas compartilhados são reexportados aqui.
export { messageResponseSchema } from '#/shared/schemas';

// TODO: descreva os campos de \`${entity}\`.
export const create${Entity}Schema = z.object({});

export const update${Entity}Schema = create${Entity}Schema.partial();

// TODO: descreva a forma de \`${entity}\` retornada pela API.
export const ${entity}ResponseSchema = z.object({});

export const ${entity}ParamsSchema = z.object({
	id: z.string(),
});

export const list${ModulePlural}QuerySchema = z.object({});

export const list${ModulePlural}ResponseSchema = z.array(${entity}ResponseSchema);

export const ${entity}NotFoundResponseSchema = z.object({
	message: z.string(),
});
`,

		[`${entityName}.types.ts`]: `import type { z } from 'zod';
import type {
${typeSchemaImports}
} from './${entityName}.schema';

// Tipos sempre inferidos do schema — nunca escritos à mão, senão os dois
// divergem no primeiro campo novo.
export type Create${Entity}Input = z.infer<typeof create${Entity}Schema>;
export type Update${Entity}Input = z.infer<typeof update${Entity}Schema>;
export type ${Entity}Response = z.infer<typeof ${entity}ResponseSchema>;
`,

		[`${entityName}.errors.ts`]: `import { AppError } from '#/core/errors/app-error';

/**
 * Erros de domínio de \`${moduleName}\`.
 *
 * Só crie um erro aqui quando a mensagem for parte do contrato da API e o
 * frontend precisar distinguir o caso pelo \`code\`. Falha genérica ou de infra
 * (provedor externo fora do ar, por exemplo) continua usando os factories de
 * '#/core/errors/http-errors'.
 */

export class ${Entity}NotFoundError extends AppError {
	constructor(id: string) {
		super('${Entity} não encontrado.', 404, '${ENTITY}_NOT_FOUND', { id });
	}
}
`,

		[`use-cases/create-${entityName}.use-case.ts`]: `import type { Create${Entity}Input } from '../${entityName}.types';

export async function create${Entity}(_input: Create${Entity}Input) {
${notImplemented(`create${Entity}`)}
}
`,

		[`use-cases/update-${entityName}.use-case.ts`]: `import type { Update${Entity}Input } from '../${entityName}.types';

export async function update${Entity}(_id: string, _input: Update${Entity}Input) {
${notImplemented(`update${Entity}`)}
}
`,

		[`use-cases/delete-${entityName}.use-case.ts`]: `export async function delete${Entity}(_id: string) {
${notImplemented(`delete${Entity}`)}
}
`,

		[`use-cases/show-${entityName}.use-case.ts`]: `export async function show${Entity}(_id: string) {
${notImplemented(`show${Entity}`)}
}
`,

		[`use-cases/list-${entityName}.use-case.ts`]: `export async function list${Entity}() {
${notImplemented(`list${Entity}`)}
}
`,
	};
}
