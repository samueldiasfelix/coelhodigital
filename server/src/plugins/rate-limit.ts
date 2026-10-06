import rateLimit from '@fastify/rate-limit';
import fp from 'fastify-plugin';
import { rateLimitConfig } from '#/config/rate-limit';
import { TooManyRequests } from '#/shared/errors/http.error';

/**
 * O hook global do rate limit só alcança as rotas registradas **depois** dele.
 * Quem registra rotas próprias (`swagger`) declara este `name` em
 * `dependencies`, e o autoload carrega a dependência primeiro — sem isso a rota
 * ficaria sem teto, silenciosamente.
 *
 * Depende de `redis` porque o store do contador é o Redis: sem o plugin
 * registrado antes, `app.redis` não existiria aqui e o rate limit cairia no
 * store em memória — cada instância da API com o seu próprio contador, que é
 * exatamente o que o Redis existe para evitar.
 */
export default fp(
	async (app) => {
		await app.register(rateLimit, {
			...rateLimitConfig,
			redis: app.redis,
			// O plugin **lança** o que este builder devolver. Devolver um objeto puro
			// faz o `error-handler` não reconhecer nada e responder 500 — o corpo sai
			// certo e o status, errado. Um `AppError` carrega o 429 e cai no primeiro
			// ramo do handler, saindo no mesmo formato `{ message }` do resto da API.
			errorResponseBuilder: (_request, context) =>
				TooManyRequests(
					`Muitas requisições. Tente novamente em ${Math.ceil(
						context.ttl / 1000,
					)} segundos.`,
				),
		});
	},
	{ name: 'rate-limit', dependencies: ['redis'] },
);
