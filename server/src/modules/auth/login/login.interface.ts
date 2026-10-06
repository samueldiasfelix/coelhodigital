import type { FastifyReply } from 'fastify';
import type { z } from 'zod';
import type {
	requestLoginCodeSchema,
	verifyLoginCodeSchema,
} from './login.schema';

/** Corpo da solicitação de código. */
export type RequestLoginCodeInput = z.infer<typeof requestLoginCodeSchema>;

/** Corpo da verificação de código. */
export type VerifyLoginCodeInput = z.infer<typeof verifyLoginCodeSchema>;

/** Entrada da verificação somada ao contexto da requisição. */
export interface VerifyLoginCodeContext extends VerifyLoginCodeInput {
	/** IP de origem, registrado no histórico de login. */
	ipAddress?: string | undefined;
	/** User-agent de origem, registrado no histórico de login. */
	userAgent?: string | undefined;
	/** Necessário para gravar o cookie de autenticação da sessão criada. */
	reply: FastifyReply;
}
