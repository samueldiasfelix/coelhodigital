import { z } from 'zod';

// A rota importa apenas deste arquivo; schemas compartilhados são reexportados aqui.
export { errorResponseSchema } from '#/shared/errors/schema.error';

/**
 * Corpo da solicitação de código.
 *
 * O `toLowerCase()` é normalização, não enfeite: o e-mail é a chave de busca
 * em `login_token` e a unique de `users`. Sem ele, "Ana@x.com" pediria o
 * código e "ana@x.com" não acharia nada na verificação.
 */
export const requestLoginCodeSchema = z.object({
	email: z.email().toLowerCase(),
});

/**
 * Corpo da verificação do código.
 *
 * O `toLowerCase()` se repete de propósito: emissão e verificação têm de
 * chegar à mesma string, senão o lookup falha para quem digitar com maiúsculas.
 */
export const verifyLoginCodeSchema = z.object({
	email: z.email().toLowerCase(),
	/** OTP de 6 dígitos. */
	code: z.string().regex(/^\d{6}$/, 'O código deve ter 6 dígitos.'),
});

/**
 * Resposta fixa da emissão: não revela se o e-mail tem conta. Um 404 aqui
 * transformaria o endpoint em oráculo de cadastro.
 */
export const requestLoginCodeResponseSchema = z.object({
	message: z.string(),
});

/** Resposta da verificação: o usuário da sessão recém-aberta. */
export const sessionResponseSchema = z.object({
	user: z.object({
		id: z.string(),
		name: z.string(),
		email: z.email(),
		avatarUrl: z.string().nullable(),
	}),
});
