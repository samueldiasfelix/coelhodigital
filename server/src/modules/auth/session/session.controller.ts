import type { FastifyReply, FastifyRequest } from 'fastify';
import { deleteCurrentSession, getCurrentSession } from './services';

export const sessionController = {
	async getCurrent(request: FastifyRequest, reply: FastifyReply) {
		const session = await getCurrentSession(request.user.sub);

		return reply.send(session);
	},

	async deleteCurrent(request: FastifyRequest, reply: FastifyReply) {
		const result = await deleteCurrentSession({
			jti: request.user.jti,
			userId: request.user.sub,
			exp: request.user.exp,
			reply,
		});

		return reply.send(result);
	},
};
