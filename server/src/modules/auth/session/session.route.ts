import type { FastifyZodInstance } from '#/shared/types/app';

import { sessionController } from './session.controller';
import {
	errorResponseSchema,
	messageResponseSchema,
	sessionResponseSchema,
} from './session.schema';

// O prefixo `/auth/session` é aplicado pelo autoload a partir do caminho do módulo.
export default async function sessionRoutes(app: FastifyZodInstance) {
	app.get('/', {
		schema: {
			operationId: 'getCurrentSession',
			tags: ['Auth'],
			summary: 'Retorna a sessão atual',
			description:
				'Devolve o usuário autenticado a partir do cookie de sessão.',
			response: {
				200: sessionResponseSchema.describe('Sessão atual'),
				401: errorResponseSchema.describe('Não autenticado'),
			},
		},
		onRequest: [app.authenticate],
		handler: sessionController.getCurrent,
	});

	app.delete('/', {
		schema: {
			operationId: 'deleteCurrentSession',
			tags: ['Auth'],
			summary: 'Encerra a sessão atual',
			description: 'Logout: limpa o cookie de autenticação.',
			response: {
				200: messageResponseSchema.describe('Sessão encerrada'),
				401: errorResponseSchema.describe('Não autenticado'),
				403: errorResponseSchema.describe('Token CSRF ausente ou inválido'),
			},
		},
		// `csrfProtection` antes de `authenticate`: rejeitar a requisição forjada
		// custa menos que validar o JWT e consultar a denylist antes de descobrir
		// que ela nem deveria ter chegado aqui.
		onRequest: [app.csrfProtection, app.authenticate],
		handler: sessionController.deleteCurrent,
	});
}
