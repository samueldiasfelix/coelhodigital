import { z } from 'zod';
import { parseOAuthIntent } from '#/shared/auth/oauth-state';
import type { FastifyZodInstance } from '#/shared/types/app';

import { googleController } from './google.controller';
import {
	errorResponseSchema,
	googleCallbackQuerySchema,
	linkedAccountResponseSchema,
	messageResponseSchema,
	sessionResponseSchema,
} from './google.schema';

// O prefixo `/auth/oauth/google` é aplicado pelo autoload a partir do caminho
// do módulo. A rota de redirect (`startRedirectPath`) é servida pelo plugin
// `@fastify/oauth2`, não por este arquivo — o cliente entra pelo fluxo em
// `/auth/oauth/google/redirect`, ou `?intent=connect` para vincular.
export default async function googleRoutes(app: FastifyZodInstance) {
	app.get('/callback', {
		schema: {
			operationId: 'googleCallback',
			tags: ['Auth'],
			summary: 'Callback do OAuth do Google',
			description:
				'Troca o code por tokens e, conforme a intenção gravada no `state`, abre a sessão (`login`) ou vincula a conta ao usuário autenticado (`connect`).',
			querystring: googleCallbackQuerySchema,
			response: {
				200: z
					.union([sessionResponseSchema, linkedAccountResponseSchema])
					.describe('Sessão criada (login) ou conta vinculada (connect)'),
				401: errorResponseSchema.describe('Falha na autenticação'),
				409: errorResponseSchema.describe(
					'Conta Google já vinculada a outro usuário',
				),
			},
		},
		// A sessão só é exigida quando a intenção é `connect`. O fluxo de login
		// tem de continuar aberto — é por ele que alguém sem conta entra.
		//
		// A checagem vive num hook, e não no handler, para o `connect` receber
		// exatamente o mesmo guardião das outras rotas autenticadas, denylist de
		// token incluída.
		onRequest: async (request, reply) => {
			if (parseOAuthIntent(request.query.state) === 'connect') {
				await app.authenticate(request, reply);
			}
		},
		handler: googleController.callback,
	});

	app.delete('/', {
		schema: {
			operationId: 'disconnectGoogleProvider',
			tags: ['Auth'],
			summary: 'Desvincula a conta Google',
			description: 'Remove o vínculo com o Google do usuário autenticado.',
			response: {
				200: messageResponseSchema.describe('Conta desvinculada'),
				401: errorResponseSchema.describe('Não autenticado'),
				409: errorResponseSchema.describe(
					'Único meio de acesso restante — desvincular trancaria o usuário para fora',
				),
				403: errorResponseSchema.describe('Token CSRF ausente ou inválido'),
			},
		},
		onRequest: [app.csrfProtection, app.authenticate],
		handler: googleController.disconnect,
	});
}
