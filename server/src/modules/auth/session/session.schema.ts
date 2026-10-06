import { z } from 'zod';

// A rota importa apenas deste arquivo; schemas compartilhados são reexportados aqui.
export { errorResponseSchema } from '#/shared/errors/schema.error';
export { messageResponseSchema } from '#/shared/schemas';

/** Como o usuário se autenticou — espelha o enum `method` de `auth_login_history`. */
export const loginMethodSchema = z.enum(['otp', 'google']);

export const sessionResponseSchema = z.object({
	user: z.object({
		id: z.string(),
		name: z.string(),
		email: z.email(),
		avatarUrl: z.string().nullable(),
	}),
});
