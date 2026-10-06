import type { FastifyReply, FastifyRequest } from 'fastify';
import type {
	RequestLoginCodeInput,
	VerifyLoginCodeInput,
} from './login.interface';
import { requestLoginCode, verifyLoginCode } from './services';

/** Entrada das rotas de login por código (OTP). */
export const loginController = {
	/**
	 * Solicita o envio de um código de acesso para o e-mail informado.
	 *
	 * @param request - Requisição com o e-mail no corpo.
	 * @param reply - Resposta com a mensagem fixa de envio.
	 */
	async requestCode(
		request: FastifyRequest<{ Body: RequestLoginCodeInput }>,
		reply: FastifyReply,
	) {
		const result = await requestLoginCode(request.body);

		return reply.send(result);
	},

	/**
	 * Valida o código e abre a sessão.
	 *
	 * IP e user-agent saem daqui porque só o controller enxerga a requisição —
	 * o service recebe o contexto já pronto e não depende do Fastify.
	 *
	 * @param request - Requisição com e-mail e código no corpo.
	 * @param reply - Resposta com o usuário da sessão; recebe o cookie de autenticação.
	 */
	async verifyCode(
		request: FastifyRequest<{ Body: VerifyLoginCodeInput }>,
		reply: FastifyReply,
	) {
		const session = await verifyLoginCode({
			...request.body,
			ipAddress: request.ip,
			userAgent: request.headers['user-agent'],
			reply,
		});

		return reply.send(session);
	},
};
