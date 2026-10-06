import type { RedisOptions } from 'ioredis';

/**
 * Opções do cliente Redis.
 *
 * Os padrões do `ioredis` são pensados para uso geral e são ruins para rate
 * limit — é o próprio `@fastify/rate-limit` que avisa. Com `connectTimeout` de
 * 10s e 20 tentativas por comando, um Redis lento ou fora do ar faz **cada
 * requisição** esperar antes de falhar: o rate limiter, que existe para
 * proteger a aplicação, vira o motivo de ela travar.
 *
 * Os valores abaixo invertem isso — falhar rápido e deixar a requisição seguir
 * (ver `skipOnError` no plugin) é melhor do que segurar o usuário na fila.
 */
export const redisConfig: RedisOptions = {
	/** 500ms para conectar. Redis é local ou de rede próxima; mais que isso é falha. */
	connectTimeout: 500,

	/**
	 * Uma tentativa por comando. O padrão (20) transforma uma indisponibilidade
	 * curta numa fila de requisições penduradas.
	 */
	maxRetriesPerRequest: 1,
};
