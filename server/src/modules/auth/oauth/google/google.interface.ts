import type { FastifyReply } from 'fastify';
import type { z } from 'zod';

import type {
	googleCallbackQuerySchema,
	googleProfileSchema,
} from './google.schema';

export type GoogleCallbackQuery = z.infer<typeof googleCallbackQuerySchema>;
export type GoogleProfile = z.infer<typeof googleProfileSchema>;

/**
 * Contexto HTTP que o login precisa e o perfil não carrega. O `code` já foi
 * trocado pelo controller — o use-case recebe o perfil pronto, nunca o
 * `request`.
 */
export interface GoogleCallbackContext {
	ipAddress?: string | undefined;
	userAgent?: string | undefined;
	reply: FastifyReply;
}
