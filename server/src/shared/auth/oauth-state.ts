import type { FastifyRequest } from 'fastify';
import { generateSecureToken } from '#//providers/security';

/**
 * O parâmetro `state` do OAuth, usado para duas coisas ao mesmo tempo.
 *
 * A original: um nonce aleatório que volta do provedor e é conferido contra um
 * cookie. Sem ele, um atacante que obtivesse um `code` da própria conta Google
 * conseguiria fazer o navegador da vítima entregá-lo ao nosso callback,
 * vinculando a conta dele à sessão dela. O nonce fecha isso, porque o atacante
 * não consegue ler nem escrever o cookie da vítima.
 *
 * A segunda: carregar a **intenção** do fluxo. O `@fastify/oauth2` só admite um
 * par `startRedirectPath`/`callbackUri` por namespace, então "entrar" e
 * "vincular ao usuário logado" chegam pela mesma rota de callback. Sem um sinal
 * dentro do `state`, o callback não teria como distinguir os dois.
 *
 * Vive em `shared/` porque `plugins/oauth.ts` gera e confere, e o módulo do
 * Google lê a intenção no callback — e `plugins/` não pode importar de
 * `modules/`. Mesma razão de [[token-denylist]].
 */

/** Nome do cookie onde o `@fastify/oauth2` guarda o `state` emitido. */
export const OAUTH_STATE_COOKIE_NAME = 'oauth2-redirect-state';

const SEPARATOR = '.';

export const OAUTH_INTENTS = ['login', 'connect'];

export type OAuthIntent = (typeof OAUTH_INTENTS)[number];

/**
 * Intenção assumida quando nada é pedido. `login` é a escolha segura: ela não
 * dá acesso a nada — o fluxo de `connect` é que exige sessão válida.
 */
const DEFAULT_INTENT: OAuthIntent = 'login';

function isIntent(value: string): value is OAuthIntent {
	return (OAUTH_INTENTS as readonly string[]).includes(value);
}

/**
 * Monta o `state` a partir de `?intent=` na entrada do fluxo
 * (`/auth/oauth/google/redirect?intent=connect`).
 *
 * Intenção desconhecida cai no default em vez de estourar: o valor vem da URL,
 * então um erro aqui viraria 500 por digitação errada de quem chamou.
 */
export function generateOAuthState(request: FastifyRequest): string {
	const requested = (request.query as { intent?: unknown } | undefined)?.intent;

	const intent =
		typeof requested === 'string' && isIntent(requested)
			? requested
			: DEFAULT_INTENT;

	return `${intent}${SEPARATOR}${generateSecureToken(16)}`;
}

/**
 * Confere o `state` da volta contra o cookie emitido no redirect.
 *
 * A comparação com o cookie é o que sustenta a proteção — o `state` inteiro,
 * intenção incluída, foi emitido por nós e o atacante não tem como forjar o
 * cookie. A validação da intenção é uma segunda barreira: recusa cedo um valor
 * que não conhecemos, em vez de deixá-lo chegar ao callback.
 */
export function checkOAuthState(request: FastifyRequest): boolean {
	const state = (request.query as { state?: unknown } | undefined)?.state;
	const cookie = request.cookies[OAUTH_STATE_COOKIE_NAME];

	if (typeof state !== 'string' || !cookie || state !== cookie) {
		return false;
	}

	const [intent, nonce] = state.split(SEPARATOR);

	return Boolean(intent && nonce && isIntent(intent));
}

/**
 * Lê a intenção de um `state` já validado por `checkOAuthState`.
 *
 * O default aqui é redundante na prática — nada chega ao callback sem passar
 * pela conferência —, mas evita que uma mudança futura na ordem das checagens
 * transforme um `state` malformado em `undefined` correndo solto.
 */
export function parseOAuthIntent(state: unknown): OAuthIntent {
	if (typeof state !== 'string') {
		return DEFAULT_INTENT;
	}

	const [intent] = state.split(SEPARATOR);

	return intent && isIntent(intent) ? intent : DEFAULT_INTENT;
}
