import type { FastifyReply } from 'fastify';
import type { z } from 'zod';
import type { User } from '#//database/schemas';
import type {
	loginMethodSchema,
	sessionResponseSchema,
} from './session.schema';

/** Como o usuário se autenticou — espelha o enum `method` de `auth_login_history`. */
export type LoginMethod = z.infer<typeof loginMethodSchema>;

export type SessionResponse = z.infer<typeof sessionResponseSchema>;

/** Recorte do usuário devolvido pela API. */
export type SessionUser = SessionResponse['user'];

/** Dados do token atual, lidos de `request.user` pelo controller. */
export interface DeleteCurrentSessionInput {
	jti: string;
	userId: string;
	/** Claim `exp` do JWT, em segundos desde a epoch. */
	exp: number;
	reply: FastifyReply;
}

export interface CreateSessionInput {
	user: User;
	method: LoginMethod;
	ipAddress?: string | undefined;
	userAgent?: string | undefined;
	reply: FastifyReply;
}
