import type { FastifyReply, FastifyRequest } from 'fastify';
import type { VerifyEmailInput } from './email-verification.interface';
import { confirmEmailVerification, requestEmailVerification } from './services';

export const emailVerificationController = {
	async request(request: FastifyRequest, reply: FastifyReply) {
		const result = await requestEmailVerification(request.user.sub);

		return reply.send(result);
	},

	async verify(
		request: FastifyRequest<{ Body: VerifyEmailInput }>,
		reply: FastifyReply,
	) {
		const result = await confirmEmailVerification(request.body.token);

		return reply.send(result);
	},
};
