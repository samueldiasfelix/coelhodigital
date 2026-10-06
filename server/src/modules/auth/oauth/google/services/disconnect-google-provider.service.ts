import { isActiveUser } from '#/shared/policies/is-active-user.policy';

import { InvalidSessionError } from '../../../session/session.error';
import { sessionRepository } from '../../../session/session.repository';
import {
	GoogleAccountNotLinkedError,
	GoogleOnlyAccessMethodError,
} from '../google.error';
import { googleRepository } from '../google.repository';
import { GOOGLE_PROVIDER } from '../google.util';

/**
 * Desvincula a conta Google do usuário autenticado.
 *
 * Recusa quando o Google é o único meio de acesso restante: sem e-mail
 * verificado nem senha, desvincular trancaria o usuário para fora da própria
 * conta.
 */
export async function disconnectGoogleProvider(userId: string) {
	const linked = await googleRepository.findByUser(userId, GOOGLE_PROVIDER);

	if (!linked) {
		throw new GoogleAccountNotLinkedError();
	}

	const user = await sessionRepository.findUserById(userId);

	if (!isActiveUser(user)) {
		throw new InvalidSessionError();
	}

	if (!user.emailVerifiedAt && !user.password) {
		throw new GoogleOnlyAccessMethodError();
	}

	await googleRepository.unlink(userId, GOOGLE_PROVIDER);

	return { message: 'Conta Google desvinculada com sucesso.' };
}
