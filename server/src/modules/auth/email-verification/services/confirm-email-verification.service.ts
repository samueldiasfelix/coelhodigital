import { hashToken } from '#//providers/security';
import { isActiveUser } from '#/shared/policies/is-active-user.policy';

import { sessionRepository } from '../../session/session.repository';
import {
	EmailChangedSinceRequestError,
	InvalidVerificationLinkError,
} from '../email-verification.error';
import { emailVerificationRepository } from '../email-verification.repository';

/**
 * Confirma o e-mail a partir do token do link.
 *
 * O token é consumido antes de qualquer outra checagem: link de uso único que
 * só é queimado no caminho feliz pode ser reapresentado enquanto alguma
 * validação abaixo continuar falhando.
 */
export async function confirmEmailVerification(rawToken: string) {
	const tokenHash = hashToken(rawToken).toString('hex');
	const token = await emailVerificationRepository.findActiveByHash(tokenHash);

	if (!token) {
		throw new InvalidVerificationLinkError();
	}

	await emailVerificationRepository.consume(token.id);

	const user = await sessionRepository.findUserById(token.userId);

	if (!isActiveUser(user)) {
		throw new InvalidVerificationLinkError();
	}

	// Idempotente: reabrir o link de um e-mail já verificado devolve sucesso em
	// vez de erro — do ponto de vista do usuário o objetivo já foi alcançado.
	if (user.emailVerifiedAt) {
		return { user: { id: user.id, email: user.email, emailVerified: true } };
	}

	// O e-mail mudou entre o pedido e a confirmação: o link prova posse do
	// endereço antigo, não do atual, então verificar aqui marcaria como
	// confirmado um endereço que ninguém provou.
	if (token.email !== user.email) {
		throw new EmailChangedSinceRequestError();
	}

	await sessionRepository.markEmailVerified(user.id);

	return { user: { id: user.id, email: user.email, emailVerified: true } };
}
