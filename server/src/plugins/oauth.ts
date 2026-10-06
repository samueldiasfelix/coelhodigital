import fastifyOauth2Plugin from '@fastify/oauth2';
import fp from 'fastify-plugin';
import { googleOauthOptions } from '#/config/oauth';
import {
	checkOAuthState,
	generateOAuthState,
	OAUTH_STATE_COOKIE_NAME,
} from '#/shared/auth/oauth-state';

/**
 * Depende de `cookie`: o `state` do OAuth vai e volta num cookie, e sem o
 * `@fastify/cookie` registrado antes o plugin criaria a própria instância dele.
 */
export default fp(
	async (app) => {
		app.register(fastifyOauth2Plugin, {
			...googleOauthOptions,

			// As funções de `state` vivem aqui, e não em `config/oauth.ts`, porque
			// importam de `shared/` — e `config/` é a ponta da cadeia de camadas, não
			// pode importar de ninguém. `config/` fica só com credenciais e caminhos.
			//
			// O plugin exige as duas juntas: fornecer só uma é erro de inicialização.
			generateStateFunction: generateOAuthState,
			checkStateFunction: checkOAuthState,

			redirectStateCookieName: OAUTH_STATE_COOKIE_NAME,

			// `sameSite: 'lax'` é obrigatório: a volta do Google é uma navegação
			// top-level vinda de outro site, e com `strict` o cookie de `state` não
			// seria enviado — todo callback falharia na conferência.
			cookie: {
				path: '/',
				httpOnly: true,
				secure: true,
				sameSite: 'lax',
			},
		});
	},
	{ name: 'oauth', dependencies: ['cookie'] },
);
