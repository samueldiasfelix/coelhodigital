import swagger from '@fastify/swagger';
import scalarApiReference from '@scalar/fastify-api-reference';
import fp from 'fastify-plugin';
import { swaggerConfig } from '#/config/swagger';

/**
 * Único plugin que registra rotas próprias (`/docs` e `/docs/json`), e por isso
 * o que carrega por último.
 *
 * Duas coisas se resolvem no momento em que a **rota** é registrada, não no da
 * requisição: os hooks globais que valem para ela e o error handler que ela vai
 * usar. Rota criada antes do plugin correspondente fica de fora para sempre —
 * silenciosamente. Daí a lista de `dependencies`: é todo plugin que precisa
 * alcançar estas rotas. Antes isso era garantido por um prefixo `@` no nome dos
 * arquivos, que forçava a ordem alfabética do autoload; agora está declarado.
 */
export default fp(
	async (app) => {
		await app.register(swagger, swaggerConfig);
		await app.register(scalarApiReference, { routePrefix: '/docs' });

		app.get(
			'/docs/json',
			{
				schema: {
					hide: true,
				},
			},
			() => {
				return app.swagger();
			},
		);
	},
	{
		name: 'swagger',
		dependencies: [
			'cookie',
			'cors',
			'csrf',
			'error-handler',
			'helmet',
			'rate-limit',
		],
	},
);
