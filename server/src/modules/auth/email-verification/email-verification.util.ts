import { env } from '#/config/env';

/**
 * Validade do link de verificação. Mais folgada que um OTP (o usuário pode
 * abrir o e-mail mais tarde), mas ainda curta — um link de uso único que dura
 * dias é um passivo se o e-mail vazar.
 */
export const EMAIL_VERIFICATION_LINK_TTL_MINUTES = 60;

/**
 * Rota da página de verificação no frontend. É ela que recebe o link do
 * e-mail, lê o `token` da query e chama `POST /auth/email-verification/verify`
 * para confirmar.
 */
const FRONTEND_VERIFY_PATH = '/verify-email';

/**
 * Monta o link de verificação que vai no e-mail — apontando para o frontend,
 * não para o backend.
 *
 * Por que o frontend e não a rota da API direto: o link fica no domínio do
 * produto e, principalmente, quem confirma é um `POST` que a página dispara.
 * Scanners de e-mail que fazem `GET` no link só carregam a página e não gastam
 * o token de uso único — um `GET` que confirmasse seria consumido no prefetch.
 *
 * Usa `URL`/`searchParams` para o token (hex) já sair codificado.
 */
export function buildVerificationUrl(token: string): string {
	const url = new URL(FRONTEND_VERIFY_PATH, env.FRONTEND_URL);
	url.searchParams.set('token', token);

	return url.toString();
}
