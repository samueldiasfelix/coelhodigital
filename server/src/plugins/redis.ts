import fastifyRedis from '@fastify/redis';
import fp from 'fastify-plugin';
import { redisClient } from '#//providers/redis';

/**
 * Expõe o cliente Redis como `app.redis` e amarra o ciclo de vida dele ao da
 * aplicação.
 *
 * Registra o cliente que já existe em `shared/providers/redis` em vez de deixar
 * o plugin criar o seu: assim há uma conexão só, compartilhada com quem também
 * fala com o Redis fora do ciclo de requisição (a denylist de token).
 *
 * `rate-limit` declara este plugin em `dependencies` e lê o store por
 * `app.redis` — então este arquivo carrega antes dele.
 *
 * `closeClient: true` fecha a conexão no hook `onClose` da aplicação. Vale
 * notar que hoje **nada chama `app.close()`**: o `server.ts` não trata `SIGTERM`
 * nem `SIGINT`, então na prática o encerramento é sempre abrupto e o mesmo vale
 * para o pool do MySQL. A opção fica ligada para o dia em que o desligamento
 * gracioso existir — não custa nada e evita ter de lembrar disso depois.
 */
export default fp(
	async (app) => {
		await app.register(fastifyRedis, {
			client: redisClient,
			closeClient: true,
		});
	},
	{ name: 'redis' },
);
