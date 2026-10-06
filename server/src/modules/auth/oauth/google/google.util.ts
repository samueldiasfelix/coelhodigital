import type { FastifyRequest } from 'fastify';
import { BadGateway } from '#/shared/errors/http.error';
import { InvalidOAuthStateError } from './google.error';
import type { GoogleProfile } from './google.interface';
import { googleProfileSchema } from './google.schema';

/** Valor gravado em `account.provider` para autenticação via Google OAuth. */
export const GOOGLE_PROVIDER = 'google';

/**
 * Endpoint oficial da API Google OAuth 2.0 para obter
 * as informações do usuário autenticado a partir do
 * Access Token.
 */
export const GOOGLE_USERINFO_URL =
	'https://www.googleapis.com/oauth2/v3/userinfo';

/**
 * Troca o `code` da query pelo access token e busca o perfil.
 *
 * Os tokens do Google morrem nesta função: não guardamos nada em `account`.
 * Como não chamamos APIs do Google em nome do usuário, persistir o refresh
 * token seria só ampliar o estrago de um vazamento do banco.
 */
export async function fetchGoogleProfile(
	request: FastifyRequest,
): Promise<GoogleProfile> {
	// A troca também é onde o `checkStateFunction` roda. Quando o `state` não
	// confere, o `@fastify/oauth2` lança um `Error` cru, sem `statusCode` — o
	// `error-handler` não teria como reconhecê-lo e devolveria 500 para um
	// callback simplesmente expirado. Traduzimos só essa falha; qualquer outra
	// continua sendo problema do provedor.
	const { token } = await request.server.googleOAuth2
		.getAccessTokenFromAuthorizationCodeFlow(request)
		.catch((error: unknown) => {
			if (error instanceof Error && error.message === 'Invalid state') {
				throw new InvalidOAuthStateError();
			}

			throw BadGateway('Falha ao autenticar com o Google.', error);
		});

	const response = await fetch(GOOGLE_USERINFO_URL, {
		headers: { Authorization: `Bearer ${token.access_token}` },
	});

	if (!response.ok) {
		throw BadGateway('Não foi possível obter o perfil do Google.');
	}

	return googleProfileSchema.parse(await response.json());
}
