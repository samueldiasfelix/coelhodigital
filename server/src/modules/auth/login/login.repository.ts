import { and, desc, eq, gt, isNull, sql } from 'drizzle-orm';
import { db } from '#/database/client';
import { type LoginToken, loginToken } from '#/database/schemas';

/** Acesso à tabela `login_token`. */
export const loginRepository = {
	/**
	 * Grava o HMAC do código emitido — o código em claro nunca chega ao banco.
	 *
	 * @param data - E-mail, hash do código e instante de expiração.
	 */
	async createToken(data: {
		email: string;
		tokenHash: string;
		expiresAt: Date;
	}): Promise<void> {
		await db.insert(loginToken).values(data);
	},

	/**
	 * Busca o código ativo do e-mail (não consumido e dentro da validade).
	 *
	 * A busca é por e-mail, e não pelo hash do código recebido: com lookup por
	 * hash, um código errado simplesmente não encontraria linha nenhuma e o
	 * contador de `attempts` nunca subiria — o limite de tentativas viraria
	 * decoração e a força bruta seria livre. Achando a linha pelo e-mail, o
	 * service compara o hash e contabiliza o erro.
	 *
	 * @param email - E-mail já normalizado em minúsculas.
	 * @returns O código ativo mais recente, ou `undefined` se não houver.
	 */
	async findActiveByEmail(email: string): Promise<LoginToken | undefined> {
		const [token] = await db
			.select()
			.from(loginToken)
			.where(
				and(
					eq(loginToken.email, email),
					isNull(loginToken.consumedAt),
					gt(loginToken.expiresAt, new Date()),
				),
			)
			.orderBy(desc(loginToken.createdAt))
			.limit(1);

		return token;
	},

	/**
	 * Há um código emitido para este e-mail nos últimos `withinSeconds`?
	 *
	 * A comparação é feita **no SQL**, contra `NOW()`, e não em JavaScript. O
	 * `created_at` é preenchido pelo banco (`defaultNow()`) na hora local do
	 * servidor MySQL, e o driver devolve esse valor como se fosse UTC — numa
	 * máquina em UTC-3, a linha volta com 3 horas de atraso. Um
	 * `Date.now() - createdAt.getTime()` daria sempre um número enorme e o
	 * cooldown nunca dispararia.
	 *
	 * Não checa `expires_at`: um código criado há menos de um minuto não tem
	 * como estar expirado, com TTL de 10 minutos.
	 *
	 * @param email - E-mail já normalizado em minúsculas.
	 * @param withinSeconds - Janela do cooldown, em segundos.
	 */
	async hasRecentToken(email: string, withinSeconds: number): Promise<boolean> {
		const [row] = await db
			.select({ id: loginToken.id })
			.from(loginToken)
			.where(
				and(
					eq(loginToken.email, email),
					isNull(loginToken.consumedAt),
					sql`${loginToken.createdAt} > DATE_SUB(NOW(), INTERVAL ${withinSeconds} SECOND)`,
				),
			)
			.limit(1);

		return Boolean(row);
	},

	/**
	 * Marca `consumed_at`: um código só vale uma vez.
	 *
	 * @param id - Id da linha em `login_token`.
	 */
	async consume(id: string): Promise<void> {
		await db
			.update(loginToken)
			.set({ consumedAt: new Date() })
			.where(eq(loginToken.id, id));
	},

	/**
	 * Incrementa `attempts` para travar força bruta no código de 6 dígitos.
	 *
	 * @param id - Id da linha em `login_token`.
	 */
	async incrementAttempts(id: string): Promise<void> {
		await db
			.update(loginToken)
			.set({ attempts: sql`${loginToken.attempts} + 1` })
			.where(eq(loginToken.id, id));
	},

	/**
	 * Apaga todos os códigos do e-mail — chamado antes de emitir um novo e
	 * depois de estourar o limite de tentativas.
	 *
	 * Delete de verdade, não `consumed_at`: a tabela é efêmera por design e
	 * manter as linhas antigas acumularia hashes que podem colidir com a
	 * unique de `token_hash` numa emissão futura para o mesmo e-mail.
	 *
	 * @param email - E-mail já normalizado em minúsculas.
	 */
	async deleteByEmail(email: string): Promise<void> {
		await db.delete(loginToken).where(eq(loginToken.email, email));
	},
};
