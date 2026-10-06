import type { User } from '#//database/schemas';
import type { SessionUser } from './session.interface';

/** Recorte do usuário exposto na sessão — o resto da linha não sai da API. */
export function toSessionUser(user: User): SessionUser {
	return {
		id: user.id,
		name: user.name,
		email: user.email,
		avatarUrl: user.avatarUrl,
	};
}
