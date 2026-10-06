import { AUTH_COOKIE_NAME, authCookieOptions } from '#/config/cookie';
import { tokenDenylist } from '#/shared/auth/token-denylist';

import type { DeleteCurrentSessionInput } from '../session.interface';

/**
 * Logout: revoga o token e limpa o cookie.
 *
 * A revogação vem **antes** do `clearCookie`. Se a gravação na denylist falhar,
 * o cookie continua de pé e o cliente recebe erro — sai da operação sabendo que
 * não deslogou. Na ordem inversa o cookie sumiria da tela enquanto o token
 * seguia válido por 7 dias, que é exatamente a falsa sensação de segurança que
 * esta mudança existe para eliminar.
 *
 * O `clearCookie` repete os atributos do `authCookieOptions` porque o navegador
 * só descarta o cookie quando `path`, `domain` e `sameSite` batem com os do
 * cookie original — divergir aqui deixa o cookie de pé.
 */
export async function deleteCurrentSession({
	jti,
	userId,
	exp,
	reply,
}: DeleteCurrentSessionInput) {
	await tokenDenylist.revoke({
		jti,
		userId,
		// `exp` do JWT vem em segundos desde a epoch; `Date` espera milissegundos.
		expiresAt: new Date(exp * 1000),
	});

	reply.clearCookie(AUTH_COOKIE_NAME, authCookieOptions);

	return { message: 'Sessão encerrada com sucesso.' };
}
