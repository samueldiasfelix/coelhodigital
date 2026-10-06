import { and, eq } from 'drizzle-orm';
import { uuidv7 } from 'uuidv7';
import { db } from '#//database/client';
import { type Account, account, type User, users } from '#//database/schemas';
import { InternalServerError } from '#/shared/errors/http.error';

/** Acesso à tabela `account`. */
export const googleRepository = {
	/** Lookup do callback: `(provider, provider_account_id)` é a unique da tabela. */
	async findByProviderAccount(
		provider: string,
		providerAccountId: string,
	): Promise<Account | undefined> {
		const [linked] = await db
			.select()
			.from(account)
			.where(
				and(
					eq(account.provider, provider),
					eq(account.providerAccountId, providerAccountId),
				),
			)
			.limit(1);

		return linked;
	},

	async findByUser(
		userId: string,
		provider: string,
	): Promise<Account | undefined> {
		const [linked] = await db
			.select()
			.from(account)
			.where(and(eq(account.userId, userId), eq(account.provider, provider)))
			.limit(1);

		return linked;
	},

	async link(data: {
		userId: string;
		provider: string;
		providerAccountId: string;
	}): Promise<void> {
		await db.insert(account).values(data);
	},

	/**
	 * Cria usuário e vínculo numa transação só.
	 *
	 * Se o insert do vínculo falhar sozinho, sobraria um usuário órfão com o
	 * e-mail ocupado: a próxima tentativa de login pelo Google acharia o
	 * usuário sem vínculo e o fluxo ficaria travado na unique do e-mail.
	 */
	async createUserWithAccount(data: {
		name: string;
		email: string;
		avatarUrl?: string | undefined;
		emailVerified: boolean;
		provider: string;
		providerAccountId: string;
	}): Promise<User> {
		const id = uuidv7();

		await db.transaction(async (tx) => {
			await tx.insert(users).values({
				id,
				name: data.name,
				email: data.email,
				avatarUrl: data.avatarUrl,
				emailVerifiedAt: data.emailVerified ? new Date() : null,
			});

			await tx.insert(account).values({
				userId: id,
				provider: data.provider,
				providerAccountId: data.providerAccountId,
			});
		});

		const [user] = await db
			.select()
			.from(users)
			.where(eq(users.id, id))
			.limit(1);

		// Invariante, não caso de uso: a linha acabou de ser inserida na transação
		// acima. Se sumiu, o problema é do servidor — 404 diria ao cliente que ele
		// pediu algo que não existe, escondendo uma falha nossa.
		if (!user) {
			throw InternalServerError('Usuário não encontrado logo após a criação.');
		}

		return user;
	},

	/** Delete real: soft delete aqui impediria revincular a mesma conta. */
	async unlink(userId: string, provider: string): Promise<void> {
		await db
			.delete(account)
			.where(and(eq(account.userId, userId), eq(account.provider, provider)));
	},
};
