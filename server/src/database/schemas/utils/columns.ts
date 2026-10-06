import { timestamp, varchar } from 'drizzle-orm/mysql-core';
import { uuidv7 } from 'uuidv7';

/**
 * Colunas reutilizáveis entre as tabelas.
 *
 * ```ts
 * export const example = mysqlTable('example', {
 * 	id: uuid(),
 * 	name: varchar('name', { length: 255 }).notNull(),
 * 	createdAt: createdAt(),
 * 	updatedAt: updatedAt(),
 * });
 * ```
 */

/** Chave primária UUIDv7 em `varchar(36)`. */
export function uuid(name = 'id') {
	return varchar(name, { length: 36 })
		.primaryKey()
		.$defaultFn(() => uuidv7());
}

/** Data de criação, preenchida automaticamente pelo banco. */
export function createdAt(name = 'created_at') {
	return timestamp(name).defaultNow().notNull();
}

/** Data da última atualização, renovada a cada `UPDATE`. */
export function updatedAt(name = 'updated_at') {
	return timestamp(name).defaultNow().onUpdateNow().notNull();
}

/** Soft delete: nulo enquanto o registro estiver ativo. */
export function deletedAt(name = 'deleted_at') {
	return timestamp(name);
}

interface TimestampsOptions {
	/** Adiciona `deleted_at` — use em tabelas críticas (login, pagamentos). */
	softDelete?: boolean;
}

/**
 * Atalho para espalhar `created_at` + `updated_at` de uma vez.
 * Com `{ softDelete: true }` inclui também `deleted_at`.
 *
 * ```ts
 * ...timestamps()                    // created_at, updated_at
 * ...timestamps({ softDelete: true }) // + deleted_at
 * ```
 */
export function timestamps(options: { softDelete: true }): {
	createdAt: ReturnType<typeof createdAt>;
	updatedAt: ReturnType<typeof updatedAt>;
	deletedAt: ReturnType<typeof deletedAt>;
};
export function timestamps(options?: { softDelete?: false }): {
	createdAt: ReturnType<typeof createdAt>;
	updatedAt: ReturnType<typeof updatedAt>;
};
export function timestamps(options: TimestampsOptions = {}) {
	return {
		createdAt: createdAt(),
		updatedAt: updatedAt(),
		...(options.softDelete ? { deletedAt: deletedAt() } : {}),
	};
}
