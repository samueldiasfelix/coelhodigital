import type {
	CookieSerializeOptions,
	FastifyCookieOptions,
} from '@fastify/cookie';
import { env } from './env';

/**
 * Nomes e atributos de todo cookie que a API grava.
 *
 * Ficam juntos de propósito: cookie é contrato entre quem escreve e quem lê, e
 * quando os dois lados moram em arquivos diferentes a divergência não dá erro —
 * dá 401 ou 403 sem explicação.
 */

/**
 * Cookie de sessão.
 *
 * Vive em `config/` por imposição das camadas: quem o escreve são os use-cases
 * de `session` e quem o lê é o `@fastify/jwt` (`config/jwt.ts`). `config/` não
 * pode importar de `core/` nem de `modules/`, então este é o único ponto que os
 * dois lados alcançam.
 */
export const AUTH_COOKIE_NAME = 'token';

/** Cookie do segredo CSRF — nome padrão do `@fastify/csrf-protection`. */
export const CSRF_SECRET_COOKIE_NAME = '_csrf';

/**
 * Cookie do token CSRF. O nome é o que `axios` e Angular procuram por
 * convenção — mudá-lo quebra a integração automática desses clientes.
 */
export const XSRF_TOKEN_COOKIE_NAME = 'XSRF-TOKEN';

export const cookieConfig: FastifyCookieOptions = {
	secret: env.COOKIE_SECRET,
};

/**
 * Atributos do cookie de sessão, usados na emissão (`setCookie`) e na limpeza
 * (`clearCookie`). Os dois precisam ser idênticos: o navegador só descarta o
 * cookie quando `path`, `domain` e `sameSite` batem com os do original.
 */
export const authCookieOptions: CookieSerializeOptions = {
	path: '/',
	httpOnly: true,
	secure: true,
	sameSite: 'lax',
	signed: true,
	maxAge: 60 * 60 * 24 * 7, // 7 days, matching the JWT TTL.
};

/**
 * Atributos do cookie do **segredo** CSRF. Espelham os do cookie de sessão:
 * `httpOnly` e assinado, porque é ele que sustenta a verificação.
 */
export const csrfSecretCookieOptions: CookieSerializeOptions = {
	signed: true,
	path: '/',
	httpOnly: true,
	secure: true,
	sameSite: 'lax',
};

/**
 * Atributos do cookie do **token** CSRF.
 *
 * Precisa ser legível por JavaScript — é o motivo de existir — e **não
 * assinado**: o cliente devolve o valor cru, e a assinatura do
 * `@fastify/cookie` viria junto, fazendo a conferência falhar.
 */
export const xsrfTokenCookieOptions: CookieSerializeOptions = {
	path: '/',
	httpOnly: false,
	signed: false,
	secure: true,
	sameSite: 'lax',
};
