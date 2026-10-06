import jwt from '@fastify/jwt';
import type { FastifyReply, FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';
import { jwtConfig } from '#/config/jwt';
import { tokenDenylist } from '#/shared/auth/token-denylist';

/**
 * Depende de `cookie`: o `jwtConfig` lê o token do cookie assinado, e o
 * `@fastify/jwt` só consegue fazer isso se o `@fastify/cookie` já estiver
 * registrado.
 */
export default fp(
	async (app) => {
		app.register(jwt, jwtConfig);

		app.decorate(
			'authenticate',
			async (request: FastifyRequest, reply: FastifyReply) => {
				try {
					await request.jwtVerify();
				} catch (err) {
					return reply.status(401).send(err);
				}

				// Tokens emitidos antes da denylist não têm `jti` e são impossíveis de
				// revogar. Recusá-los força um login novo — a alternativa seria deixar
				// passar por até 7 dias justamente o que esta checagem existe para
				// barrar.
				if (!request.user.jti) {
					return reply.status(401).send({ message: 'Sessão inválida.' });
				}

				// Assinatura válida não basta: o token pode ter sido revogado por um
				// logout. Sem esta consulta, uma cópia do token levada antes do logout
				// continuaria entrando até expirar.
				if (await tokenDenylist.isRevoked(request.user.jti)) {
					return reply.status(401).send({ message: 'Sessão encerrada.' });
				}
			},
		);
	},
	{ name: 'jwt', dependencies: ['cookie'] },
);
