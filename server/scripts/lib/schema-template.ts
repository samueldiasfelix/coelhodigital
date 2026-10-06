import {
	toCamelCase,
	toKebabCase,
	toPascalCase,
	toSnakeCase,
} from './utils.ts';

export interface SchemaFile {
	/** Nome do arquivo em kebab-case (ex.: `order-items.ts`). */
	fileName: string;
	content: string;
}

/**
 * Gera um schema Drizzle para MySQL alinhado à convenção do projeto,
 * reaproveitando os helpers de `schemas/utils/columns.ts`:
 * `uuid()` para a PK e `timestamps()` para `created_at` / `updated_at`.
 */
export function buildSchemaFile(rawName: string): SchemaFile {
	const fileBase = toKebabCase(rawName);
	const entity = toCamelCase(rawName);
	const Entity = toPascalCase(rawName);
	const tableName = toSnakeCase(rawName);

	const content = `import { mysqlTable } from 'drizzle-orm/mysql-core';
import { timestamps, uuid } from './utils/columns';

export const ${entity} = mysqlTable('${tableName}', {
	id: uuid(),

	// createdAt, updatedAt — use \`timestamps({ softDelete: true })\` para
	// incluir \`deleted_at\` em tabelas críticas.
	...timestamps(),
});

export type ${Entity} = typeof ${entity}.$inferSelect;
export type New${Entity} = typeof ${entity}.$inferInsert;
`;

	return { fileName: `${fileBase}.ts`, content };
}
