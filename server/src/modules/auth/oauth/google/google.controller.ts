import type { FastifyReply, FastifyRequest } from 'fastify';
import { parseOAuthIntent } from '#/shared/auth/oauth-state';
import { fetchGoogleProfile } from './google.util';
import {
	connectGoogleProvider,
	disconnectGoogleProvider,
	googleCallback,
} from './services';

export const googleController = {
	/**
	 * Callback único do OAuth, para entrar e para vincular.
	 *
	 * A troca do `code` acontece aqui, **uma vez**, antes do desvio: o `code` do
	 * OAuth é de uso único, então trocá-lo dentro de cada use-case faria o
	 * segundo caminho falhar.
	 *
	 * Quem exige a sessão no fluxo de `connect` é o hook `onRequest` da rota, não
	 * este handler — a autenticação continua sendo decisão da rota, como no resto
	 * da API.
	 */
	async callback(request: FastifyRequest, reply: FastifyReply) {
		const profile = await fetchGoogleProfile(request);
		const intent = parseOAuthIntent(
			(request.query as { state?: unknown }).state,
		);

		if (intent === 'connect') {
			const linked = await connectGoogleProvider(profile, request.user.sub);

			return reply.send(linked);
		}

		const session = await googleCallback(profile, {
			ipAddress: request.ip,
			userAgent: request.headers['user-agent'],
			reply,
		});

		return reply.send(session);
	},

	async disconnect(request: FastifyRequest, reply: FastifyReply) {
		const result = await disconnectGoogleProvider(request.user.sub);

		return reply.send(result);
	},
};
