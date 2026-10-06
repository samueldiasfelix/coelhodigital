import { relations } from 'drizzle-orm';
import { index, mysqlTable, timestamp, varchar } from 'drizzle-orm/mysql-core';
import { users } from './user';
import { timestamps, uuid } from './utils/columns';

/**
 * Tokens de link de verificação de e-mail para um usuário já existente.
 *
 * Ao contrário do OTP de login (6 dígitos), aqui o token é longo e aleatório
 * (256 bits): não é enumerável, então não há `attempts` a limitar — a posse do
 * token é a própria prova. Guardamos só o HMAC-SHA256 dele (`token_hash`),
 * nunca o valor que vai no link; a verificação recalcula o HMAC do token
 * recebido e busca por ele.
 *
 * Duas características vêm de ser um fluxo pós-cadastro:
 *
 * - Tem `user_id`: o dono é sempre conhecido (diferente do login, chaveado por
 *   e-mail para servir a quem ainda não tem conta).
 * - Guarda o `email` alvo, congelado na emissão. O link prova posse de *um
 *   e-mail específico*; se o usuário trocar o e-mail antes de clicar, comparar
 *   contra este valor evita marcar como verificado um e-mail que ninguém
 *   confirmou.
 *
 * Linhas são efêmeras: consumidas ou expiradas, podem ser apagadas de vez
 * (sem soft delete).
 */
export const emailVerificationToken = mysqlTable(
	'email_verification_token',
	() => ({
		id: uuid(),

		userId: varchar('user_id', { length: 36 })
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),

		/** E-mail que este token confirma — congelado na emissão. */
		email: varchar('email', { length: 255 }).notNull(),

		/** HMAC-SHA256 do token em hex — 64 chars, tamanho fixo. */
		tokenHash: varchar('token_hash', { length: 64 }).notNull().unique(),

		expiresAt: timestamp('expires_at').notNull(),

		/** Preenchido no resgate — link usado não vale de novo. */
		consumedAt: timestamp('consumed_at'),

		// createdAt, updatedAt
		...timestamps(),
	}),
	(table) => [
		// Lookup por usuário: invalidação dos tokens anteriores ao emitir um novo.
		index('email_verification_token_user_id_idx').on(table.userId),
		// Varredura da rotina de limpeza.
		index('email_verification_token_expires_at_idx').on(table.expiresAt),
	],
);

export const emailVerificationTokenRelations = relations(
	emailVerificationToken,
	({ one }) => ({
		user: one(users, {
			fields: [emailVerificationToken.userId],
			references: [users.id],
		}),
	}),
);

export type EmailVerificationToken = typeof emailVerificationToken.$inferSelect;
export type NewEmailVerificationToken =
	typeof emailVerificationToken.$inferInsert;
