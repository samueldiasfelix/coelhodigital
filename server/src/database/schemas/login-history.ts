import { relations } from 'drizzle-orm';
import { index, mysqlEnum, mysqlTable, varchar } from 'drizzle-orm/mysql-core';

import { users } from './user';
import { createdAt, uuid } from './utils/columns';

/**
 * Histórico de logins bem-sucedidos — origem de cada sessão.
 *
 * Linha imutável: só `created_at`, sem `updated_at`. Um registro de auditoria
 * que pode ser alterado não serve como auditoria.
 */
export const loginHistory = mysqlTable(
	'login_history',
	() => ({
		id: uuid(),

		userId: varchar('user_id', { length: 36 })
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),

		/** Como o usuário entrou. */
		method: mysqlEnum('method', ['otp', 'google']).notNull(),

		/** 45 chars cobrem IPv6, inclusive no formato IPv4-mapeado. */
		ipAddress: varchar('ip_address', { length: 45 }),

		userAgent: varchar('user_agent', { length: 512 }),

		createdAt: createdAt(),
	}),
	(table) => [
		// "Últimos acessos deste usuário", ordenado por data.
		index('login_history_user_created_idx').on(table.userId, table.createdAt),
	],
);

export const loginHistoryRelations = relations(loginHistory, ({ one }) => ({
	user: one(users, {
		fields: [loginHistory.userId],
		references: [users.id],
	}),
}));

export type LoginHistory = typeof loginHistory.$inferSelect;
export type NewLoginHistory = typeof loginHistory.$inferInsert;
