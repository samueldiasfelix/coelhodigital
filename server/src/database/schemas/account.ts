import { relations } from 'drizzle-orm';
import {
	index,
	mysqlTable,
	uniqueIndex,
	varchar,
} from 'drizzle-orm/mysql-core';

import { users } from './user';
import { timestamps, uuid } from './utils/columns';

/**
 * Contas de provedores externos (OAuth) vinculadas a um usuário.
 * Um usuário pode ter várias contas — uma por provedor.
 *
 * Só guardamos o que identifica o usuário no provedor. Os tokens do OAuth
 * são consumidos no callback e descartados: sem chamadas a APIs do provedor
 * em nome do usuário, persistí-los seria só passivo de segurança.
 *
 * Sem soft delete de propósito: desvincular uma conta apaga a linha, senão a
 * unique abaixo impediria o usuário de vincular o mesmo provedor de novo.
 */
export const account = mysqlTable(
	'account',
	() => ({
		id: uuid(),

		userId: varchar('user_id', { length: 36 })
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),

		/** Provedor OAuth (ex.: `google`). */
		provider: varchar('provider', { length: 32 }).notNull(),

		/** Identificador do usuário no provedor (`sub` no Google). */
		providerAccountId: varchar('provider_account_id', {
			length: 255,
		}).notNull(),

		// createdAt, updatedAt
		...timestamps(),
	}),
	(table) => [
		// Uma conta do provedor só pode estar vinculada a um usuário.
		uniqueIndex('account_provider_account_idx').on(
			table.provider,
			table.providerAccountId,
		),
		index('account_user_id_idx').on(table.userId),
	],
);

export const accountRelations = relations(account, ({ one }) => ({
	user: one(users, {
		fields: [account.userId],
		references: [users.id],
	}),
}));

export type Account = typeof account.$inferSelect;
export type NewAccount = typeof account.$inferInsert;
