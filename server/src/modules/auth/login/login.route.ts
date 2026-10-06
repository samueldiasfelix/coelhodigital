import type { FastifyZodInstance } from '#/shared/types/app';

import { loginController } from './login.controller';
import {
	errorResponseSchema,
	requestLoginCodeResponseSchema,
	requestLoginCodeSchema,
	sessionResponseSchema,
	verifyLoginCodeSchema,
} from './login.schema';

/**
 * Rotas do login por código (OTP).
 *
 * O prefixo `/auth/login` é aplicado pelo autoload a partir do caminho do
 * módulo — mover a pasta muda a URL pública.
 *
 * @param app - Instância tipada pelo type provider do Zod.
 */
export default async function loginRoutes(app: FastifyZodInstance) {
	app.post('/', {
		// Endpoint que dispara e-mail: sem teto, vira ferramenta de spam para
		// qualquer endereço, com custo no provedor de envio. O limite por IP é a
		// primeira barreira; a segunda é o cooldown por e-mail no service, que
		// vale mesmo para um atacante distribuído.
		config: { rateLimit: { max: 5, timeWindow: '10 minutes' } },
		schema: {
			operationId: 'requestLoginCode',
			tags: ['Auth'],
			summary: 'Solicita um código de login',
			description:
				'Envia um OTP de 6 dígitos para o e-mail informado. A resposta é a mesma exista ou não a conta.',
			body: requestLoginCodeSchema,
			response: {
				200: requestLoginCodeResponseSchema.describe('Código enviado'),
				429: errorResponseSchema.describe('Muitas requisições'),
			},
		},
		handler: loginController.requestCode,
	});

	app.post('/verify', {
		// Mais folgado que a emissão: errar o código é normal, e o `attempts` da
		// própria tabela já trava a força bruta em 5 tentativas por código. Este
		// limite existe contra quem varre e-mails, não contra quem erra o dígito.
		config: { rateLimit: { max: 15, timeWindow: '10 minutes' } },
		schema: {
			operationId: 'verifyLoginCode',
			tags: ['Auth'],
			summary: 'Valida o código e cria a sessão',
			description:
				'Confere o OTP, cria o usuário se ainda não existir, abre a sessão e devolve o cookie de autenticação.',
			body: verifyLoginCodeSchema,
			response: {
				200: sessionResponseSchema.describe('Sessão criada'),
				401: errorResponseSchema.describe('Código inválido ou expirado'),
				429: errorResponseSchema.describe('Muitas requisições'),
			},
		},
		handler: loginController.verifyCode,
	});
}
