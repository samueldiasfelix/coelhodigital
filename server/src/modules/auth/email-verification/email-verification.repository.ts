import { and, eq, gt, isNull } from 'drizzle-orm';
import { db } from '#//database/client';
import {
	type EmailVerificationToken,
	emailVerificationToken,
} from '#//database/schemas';

/** Acesso à tabela `email_verification_token`. */
export const emailVerificationRepository = {
	/** Grava o HMAC do token — o token em claro só existe no link do e-mail. */
	async createToken(data: {
		userId: string;
		email: string;
		tokenHash: string;
		expiresAt: Date;
	}): Promise<void> {
		await db.insert(emailVerificationToken).values(data);
	},

	/**
	 * Busca o token ativo pelo hash (não consumido e dentro da validade).
	 *
	 * Aqui o lookup é direto pelo hash — diferente do OTP, que buscava pelo dono
	 * para contar tentativas. Como o token tem 256 bits, não há força bruta a
	 * conter: quem apresenta o hash certo já provou posse do token.
	 */
	async findActiveByHash(
		tokenHash: string,
	): Promise<EmailVerificationToken | undefined> {
		const [token] = await db
			.select()
			.from(emailVerificationToken)
			.where(
				and(
					eq(emailVerificationToken.tokenHash, tokenHash),
					isNull(emailVerificationToken.consumedAt),
					gt(emailVerificationToken.expiresAt, new Date()),
				),
			)
			.limit(1);

		return token;
	},

	/** Marca `consumed_at`: um link só vale uma vez. */
	async consume(id: string): Promise<void> {
		await db
			.update(emailVerificationToken)
			.set({ consumedAt: new Date() })
			.where(eq(emailVerificationToken.id, id));
	},

	/**
	 * Apaga os tokens do usuário — chamado antes de emitir um novo. Delete de
	 * verdade: a tabela é efêmera e manter hashes antigos poderia colidir com a
	 * unique de `token_hash`.
	 */
	async deleteByUser(userId: string): Promise<void> {
		await db
			.delete(emailVerificationToken)
			.where(eq(emailVerificationToken.userId, userId));
	},
};
