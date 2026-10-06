import type { OAuth2Namespace } from '@fastify/oauth2';
import type { db } from '#//database/client';

declare module 'fastify' {
	interface FastifyInstance {
		db: typeof db;
		googleOAuth2: OAuth2Namespace;
		authenticate: (
			request: FastifyRequest,
			reply: FastifyReply,
		) => Promise<void>;
	}
}

/** O que assinamos. O `jti` identifica este token na denylist de revogação. */
interface JwtPayload {
	sub: string;
	email: string;
	name: string;
	jti: string;
}

/**
 * O que sai do `jwtVerify`. Além do payload, traz as claims que a própria
 * biblioteca acrescenta — `exp` é usado no logout para saber até quando a linha
 * da denylist precisa existir.
 */
interface JwtUser extends JwtPayload {
	/** Expiração em segundos desde a epoch (claim padrão do JWT). */
	exp: number;
	iat: number;
}

declare module '@fastify/jwt' {
	interface FastifyJWT {
		payload: JwtPayload;
		user: JwtUser;
	}
}
