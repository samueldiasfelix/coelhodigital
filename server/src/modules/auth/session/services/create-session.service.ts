import { uuidv7 } from 'uuidv7';
import { AUTH_COOKIE_NAME, authCookieOptions } from '#/config/cookie';

import type { CreateSessionInput } from '../session.interface';
import { toSessionUser } from '../session.mapper';
import { sessionRepository } from '../session.repository';

/**
 * Ponto único de criação de sessão, reutilizado por OTP, Google e futuras
 * estratégias — é o que evita cada fluxo assinar o JWT do seu jeito.
 *
 * O histórico é gravado depois do cookie: se o insert falhar, o usuário já
 * está autenticado e perdemos só uma linha de auditoria. Na ordem inversa, uma
 * falha de banco derrubaria um login legítimo.
 */
export async function createSession({
	user,
	method,
	ipAddress,
	userAgent,
	reply,
}: CreateSessionInput) {
	const token = await reply.jwtSign({
		sub: user.id,
		email: user.email,
		name: user.name,
		// Identificador único deste token, para o logout conseguir revogá-lo sem
		// guardar o token inteiro em lugar nenhum.
		jti: uuidv7(),
	});

	reply.setCookie(AUTH_COOKIE_NAME, token, authCookieOptions);

	await sessionRepository.recordLogin({
		userId: user.id,
		method,
		ipAddress,
		userAgent,
	});

	return { user: toSessionUser(user) };
}
