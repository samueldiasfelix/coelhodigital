import { isActiveUser } from '#/shared/policies/is-active-user.policy';

import { InvalidSessionError } from '../session.error';
import { toSessionUser } from '../session.mapper';
import { sessionRepository } from '../session.repository';

/**
 * Devolve o usuário da sessão atual.
 *
 * A checagem de `deleted_at` é obrigatória aqui: o JWT vale 7 dias e é
 * stateless, então desativar um usuário no banco não invalida o token que ele
 * já tem em mãos. Sem esta linha, uma conta removida continuaria entrando.
 */
export async function getCurrentSession(userId: string) {
	const user = await sessionRepository.findUserById(userId);

	if (!isActiveUser(user)) {
		throw new InvalidSessionError();
	}

	return { user: toSessionUser(user) };
}
