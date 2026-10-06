import type { FastifyJWTOptions } from '@fastify/jwt';
import { AUTH_COOKIE_NAME } from './cookie';
import { env } from './env';

export const jwtConfig: FastifyJWTOptions = {
	secret: env.JWT_SECRET,
	sign: {
		expiresIn: '7d', // 7 days, matching the COOKIE TTL.
	},
	cookie: {
		cookieName: AUTH_COOKIE_NAME,
		signed: true,
	},
};
