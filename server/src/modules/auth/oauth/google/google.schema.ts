import { z } from 'zod';

// A rota importa apenas deste arquivo; schemas compartilhados são reexportados aqui.
export { errorResponseSchema } from '#/shared/errors/schema.error';
export { messageResponseSchema } from '#/shared/schemas';

/** Query devolvida pelo Google no redirect de volta. */
export const googleCallbackQuerySchema = z.object({
	code: z.string(),
	state: z.string().optional(),
});

/**
 * Perfil do endpoint `userinfo` (OpenID Connect).
 *
 * `sub` é o identificador estável da conta no Google e o único campo
 * confiável para identidade: o e-mail do usuário pode mudar.
 */
export const googleProfileSchema = z.object({
	sub: z.string(),
	// Normalizado aqui pelo mesmo motivo dos schemas de login: este e-mail é
	// comparado com `users.email` para decidir se já existe conta. Diferença de
	// caixa criaria um usuário duplicado — ou esbarraria na unique da coluna.
	email: z.email().toLowerCase(),
	email_verified: z.boolean().default(false),
	name: z.string().optional(),
	picture: z.string().optional(),
});

export const sessionResponseSchema = z.object({
	user: z.object({
		id: z.string(),
		name: z.string(),
		email: z.email(),
		avatarUrl: z.string().nullable(),
	}),
});

export const linkedAccountResponseSchema = z.object({
	provider: z.string(),
	providerAccountId: z.string(),
});
