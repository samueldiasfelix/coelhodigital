import { relations } from 'drizzle-orm';
import { index, mysqlTable, timestamp, varchar } from 'drizzle-orm/mysql-core';
import { account } from './account';
import { timestamps, uuid } from './utils/columns';

export const users = mysqlTable(
	'users',
	() => ({
		id: uuid(),

		name: varchar('name', { length: 255 }).notNull(),

		email: varchar('email', { length: 255 }).notNull().unique(),

		password: varchar('password', { length: 255 }), // Passwordless

		document: varchar('document', { length: 14 }).unique(),

		avatarUrl: varchar('avatar_url', { length: 512 }),

		emailVerifiedAt: timestamp('email_verified_at'),

		// createdAt, updatedAt, deletedAt
		...timestamps({ softDelete: true }),
	}),
	(table) => [index('users_email_verified_idx').on(table.emailVerifiedAt)],
);

export const usersRelations = relations(users, ({ many }) => ({
	accounts: many(account),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
