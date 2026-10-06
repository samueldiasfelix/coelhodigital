import {
	index,
	mysqlTable,
	timestamp,
	tinyint,
	varchar,
} from 'drizzle-orm/mysql-core';

import { timestamps, uuid } from './utils/columns';

/**
 * Códigos OTP de uso único para login passwordless.
 *
 * Guardamos apenas o HMAC-SHA256 do código, nunca o valor enviado por e-mail.
 * HMAC com segredo do servidor, e não hash simples: 6 dígitos são 1 milhão de
 * combinações, então quem vaze o banco enumera todos os SHA-256 possíveis em
 * segundos. Sem o segredo, esse ataque não sai do papel. A verificação
 * recalcula o HMAC do código recebido e compara com `token_hash`.
 *
 * A chave é o e-mail, não o `user_id`, para o mesmo fluxo servir a cadastro e
 * login — e para não revelar, na emissão, se a conta já existe.
 *
 * Linhas são efêmeras: consumidas ou expiradas, podem ser apagadas de vez
 * (sem soft delete).
 */
export const loginToken = mysqlTable(
	'login_token',
	() => ({
		id: uuid(),

		email: varchar('email', { length: 255 }).notNull(),

		/** HMAC-SHA256 do token em hex — 64 chars, tamanho fixo. */
		tokenHash: varchar('token_hash', { length: 64 }).notNull().unique(),

		expiresAt: timestamp('expires_at').notNull(),

		/** Preenchido no resgate — token usado não vale de novo. */
		consumedAt: timestamp('consumed_at'),

		/**
		 * Tentativas de verificação. Com 6 dígitos são só 1 milhão de
		 * combinações: sem travar após N erros, o código é adivinhável.
		 */
		attempts: tinyint('attempts').default(0).notNull(),

		// createdAt, updatedAt
		...timestamps(),
	}),
	(table) => [
		// Lookup por e-mail: rate limit na emissão e invalidação dos anteriores.
		index('login_token_email_idx').on(table.email),
		// Varredura da rotina de limpeza.
		index('login_token_expires_at_idx').on(table.expiresAt),
	],
);

export type LoginToken = typeof loginToken.$inferSelect;
export type NewLoginToken = typeof loginToken.$inferInsert;
