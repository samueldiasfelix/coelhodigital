import { desc, eq } from 'drizzle-orm';
import { uuidv7 } from 'uuidv7';
import { db } from '#//database/client';
import {
	loginHistory,
	type NewLoginHistory,
	type User,
	users,
} from '#//database/schemas';
import { InternalServerError } from '#/shared/errors/http.error';

/**
 * Acesso a `login_history` e à tabela `users`.
 *
 * O acesso ao usuário vive aqui — e não em cada módulo de estratégia — porque
 * tanto o login por OTP quanto o OAuth precisam resolver o mesmo usuário. Duas
 * cópias dessas queries divergiriam no primeiro ajuste (soft delete, por
 * exemplo) e só uma das estratégias receberia a correção.
 *
 * As buscas **não** filtram `deleted_at`: quem decide o que fazer com um
 * usuário desativado é o service. Filtrar aqui esconderia a linha e faria o
 * fluxo de login criar um usuário novo com o mesmo e-mail — que a unique da
 * tabela recusaria.
 */
export const sessionRepository = {
	async findUserById(id: string): Promise<User | undefined> {
		const [user] = await db
			.select()
			.from(users)
			.where(eq(users.id, id))
			.limit(1);

		return user;
	},

	async findUserByEmail(email: string): Promise<User | undefined> {
		const [user] = await db
			.select()
			.from(users)
			.where(eq(users.email, email))
			.limit(1);

		return user;
	},

	/**
	 * Cria o usuário e devolve a linha já persistida.
	 *
	 * O `id` é gerado aqui, e não pelo `$defaultFn` da coluna, porque o MySQL
	 * não tem `RETURNING`: sem conhecer o id de antemão seria preciso um
	 * `SELECT` extra por e-mail para recuperar o que acabamos de inserir.
	 */
	async createUser(data: {
		name: string;
		email: string;
		avatarUrl?: string | undefined;
		emailVerified: boolean;
	}): Promise<User> {
		const id = uuidv7();

		await db.insert(users).values({
			id,
			name: data.name,
			email: data.email,
			avatarUrl: data.avatarUrl,
			emailVerifiedAt: data.emailVerified ? new Date() : null,
		});

		const user = await this.findUserById(id);

		// Invariante, não caso de uso: a linha acabou de ser inserida. Se sumiu, o
		// problema é do servidor — 404 diria ao cliente que ele pediu algo que não
		// existe, escondendo uma falha nossa.
		if (!user) {
			throw InternalServerError('Usuário não encontrado logo após a criação.');
		}

		return user;
	},

	async markEmailVerified(id: string): Promise<void> {
		await db
			.update(users)
			.set({ emailVerifiedAt: new Date() })
			.where(eq(users.id, id));
	},

	/** Registra um acesso bem-sucedido. Linha imutável: só insert. */
	async recordLogin(data: NewLoginHistory): Promise<void> {
		await db.insert(loginHistory).values(data);
	},

	/** Últimos acessos do usuário — usa o índice `(user_id, created_at)`. */
	async listByUser(userId: string, limit = 20) {
		return db
			.select()
			.from(loginHistory)
			.where(eq(loginHistory.userId, userId))
			.orderBy(desc(loginHistory.createdAt))
			.limit(limit);
	},
};
