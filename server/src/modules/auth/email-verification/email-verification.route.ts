import type { FastifyZodInstance } from '#/shared/types/app';
import { emailVerificationController } from './email-verification.controller';
import {
	confirmEmailVerificationResponseSchema,
	errorResponseSchema,
	requestEmailVerificationResponseSchema,
	verifyEmailSchema,
} from './email-verification.schema';

// O prefixo `/auth/email-verification` é aplicado pelo autoload a partir do
// caminho do módulo.
export default async function emailVerificationRoutes(app: FastifyZodInstance) {
	// Autenticada: pedir a verificação é ação de um usuário logado sobre a
	// própria conta.
	app.post('/', {
		// Também dispara e-mail. Mais apertado que o login por OTP: pedir
		// verificação é ação rara: quem já está logado não precisa de cinco links
		// por hora.
		config: { rateLimit: { max: 3, timeWindow: '1 hour' } },
		schema: {
			operationId: 'requestEmailVerification',
			tags: ['Auth'],
			summary: 'Solicita um link de verificação de e-mail',
			description:
				'Envia um link único (token de uso único com expiração) para o e-mail do usuário autenticado.',
			response: {
				200: requestEmailVerificationResponseSchema.describe('Link enviado'),
				401: errorResponseSchema.describe('Não autenticado'),
				409: errorResponseSchema.describe('E-mail já verificado'),
				429: errorResponseSchema.describe('Muitas requisições'),
				403: errorResponseSchema.describe('Token CSRF ausente ou inválido'),
			},
		},
		onRequest: [app.csrfProtection, app.authenticate],
		handler: emailVerificationController.request,
	});

	// Pública: o token do link é a própria credencial, então não exige sessão —
	// precisa funcionar mesmo se o usuário abrir o link em outro dispositivo. É
	// a página de verificação do frontend que repassa o token para cá.
	app.post('/verify', {
		// Pública e não dispara e-mail, mas é o resgate de um token de uso único:
		// o teto corta quem tentar varrer tokens em massa.
		config: { rateLimit: { max: 20, timeWindow: '1 hour' } },
		schema: {
			operationId: 'verifyEmail',
			tags: ['Auth'],
			summary: 'Confirma o e-mail a partir do token do link',
			description:
				'Recebe o token do link (repassado pela página de verificação do frontend) e marca o e-mail do usuário como verificado.',
			body: verifyEmailSchema,
			response: {
				200: confirmEmailVerificationResponseSchema.describe(
					'E-mail verificado',
				),
				400: errorResponseSchema.describe('Link inválido ou expirado'),
				409: errorResponseSchema.describe('E-mail alterado desde o pedido'),
				429: errorResponseSchema.describe('Muitas requisições'),
			},
		},
		handler: emailVerificationController.verify,
	});
}
