import type { User } from '#//database/schemas';
import { isActiveUser } from '#/shared/policies/is-active-user.policy';

import { createSession } from '../../../session/services';
import { AccountDisabledError } from '../../../session/session.error';
import { sessionRepository } from '../../../session/session.repository';
import {
	GoogleEmailNotVerifiedError,
	LinkedUserNotFoundError,
} from '../google.error';
import type { GoogleCallbackContext, GoogleProfile } from '../google.interface';
import { googleRepository } from '../google.repository';
import { GOOGLE_PROVIDER } from '../google.util';

/**
 * Conclui o fluxo OAuth de login e abre a sessão.
 *
 * Recebe o perfil já resolvido: a troca do `code` acontece uma vez só, no
 * controller, porque o `code` do OAuth é de uso único — trocá-lo de novo aqui
 * falharia quando a intenção do fluxo fosse `connect`.
 *
 * A identidade é resolvida pelo `sub`, nunca pelo e-mail: o e-mail de uma
 * conta Google pode mudar, e usá-lo como chave faria o mesmo usuário virar
 * dois — ou pior, cair na conta de outra pessoa.
 */
export async function googleCallback(
	profile: GoogleProfile,
	{ ipAddress, userAgent, reply }: GoogleCallbackContext,
) {
	// `email` já vem em minúsculas do `googleProfileSchema`.
	const email = profile.email;

	const linked = await googleRepository.findByProviderAccount(
		GOOGLE_PROVIDER,
		profile.sub,
	);

	let user: User;

	if (linked) {
		const existing = await sessionRepository.findUserById(linked.userId);

		if (!existing) {
			throw new LinkedUserNotFoundError(linked.userId);
		}

		user = existing;
	} else {
		const byEmail = await sessionRepository.findUserByEmail(email);

		if (byEmail) {
			// Sem `email_verified`, qualquer um criaria uma conta Google com o
			// e-mail alheio e cairia direto na conta existente da vítima.
			if (!profile.email_verified) {
				throw new GoogleEmailNotVerifiedError();
			}

			await googleRepository.link({
				userId: byEmail.id,
				provider: GOOGLE_PROVIDER,
				providerAccountId: profile.sub,
			});

			user = byEmail;
		} else {
			user = await googleRepository.createUserWithAccount({
				name: profile.name ?? email.split('@')[0] ?? email,
				email,
				avatarUrl: profile.picture,
				emailVerified: profile.email_verified,
				provider: GOOGLE_PROVIDER,
				providerAccountId: profile.sub,
			});
		}
	}

	if (!isActiveUser(user)) {
		throw new AccountDisabledError();
	}

	return createSession({
		user,
		method: 'google',
		ipAddress,
		userAgent,
		reply,
	});
}
