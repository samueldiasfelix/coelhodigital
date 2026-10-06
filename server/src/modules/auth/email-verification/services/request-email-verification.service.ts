import { mail } from '#//providers/mail';
import { generateSecureToken, hashToken } from '#//providers/security';
import { isActiveUser } from '#/shared/policies/is-active-user.policy';

import { InvalidSessionError } from '../../session/session.error';
import { sessionRepository } from '../../session/session.repository';
import { EmailAlreadyVerifiedError } from '../email-verification.error';
import { emailVerificationRepository } from '../email-verification.repository';
import {
	buildVerificationUrl,
	EMAIL_VERIFICATION_LINK_TTL_MINUTES,
} from '../email-verification.util';
import { verificationLinkEmail } from '../mails/send-verification-link.mail';

/**
 * Emite um link de verificação para o e-mail do usuário autenticado.
 *
 * Os tokens anteriores do usuário são apagados antes de emitir o novo: só o
 * último link vale, e a tabela não acumula hashes que colidiriam com a unique
 * de `token_hash`.
 */
export async function requestEmailVerification(userId: string) {
	const user = await sessionRepository.findUserById(userId);

	if (!isActiveUser(user)) {
		throw new InvalidSessionError();
	}

	if (user.emailVerifiedAt) {
		throw new EmailAlreadyVerifiedError();
	}

	await emailVerificationRepository.deleteByUser(userId);

	const token = generateSecureToken();

	await emailVerificationRepository.createToken({
		userId,
		email: user.email,
		tokenHash: hashToken(token).toString('hex'),
		expiresAt: new Date(
			Date.now() + EMAIL_VERIFICATION_LINK_TTL_MINUTES * 60_000,
		),
	});

	await mail.send({
		to: user.email,
		...verificationLinkEmail({ url: buildVerificationUrl(token) }),
	});

	return { message: 'Enviamos um link de verificação para o seu e-mail.' };
}
