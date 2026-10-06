import { z } from 'zod';
import { messageResponseSchema } from '#/shared/schemas';

// A rota importa apenas deste arquivo; o schema de erro vem de core.
export { errorResponseSchema } from '#/shared/errors/schema.error';

/**
 * Corpo da verificação. O `token` é o segredo de uso único do link, repassado
 * pela página de verificação do frontend. A rota é pública: o próprio token é a
 * credencial, então não exige sessão.
 */
export const verifyEmailSchema = z.object({
	token: z.string().min(1),
});

export const requestEmailVerificationResponseSchema = messageResponseSchema;

export const confirmEmailVerificationResponseSchema = z.object({
	user: z.object({
		id: z.string(),
		email: z.email(),
		emailVerified: z.boolean(),
	}),
});
