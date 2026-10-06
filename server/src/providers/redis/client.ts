import Redis from 'ioredis';
import { env } from '#/config/env';
import { redisConfig } from '#/config/redis';

/**
 * Cliente Redis da aplicação.
 *
 * Importar este arquivo **abre conexão** — por isso ele vive aqui e não em
 * `config/`, que guarda só valores (`redisConfig`) e precisa poder ser
 * importado sem consequência.
 *
 * Quem consome hoje é o `@fastify/rate-limit`, que recebe esta instância
 * diretamente, e a denylist de tokens em `shared/auth/token-denylist.ts`. O
 * `plugins/redis.ts` registra o mesmo cliente no `@fastify/redis` para expô-lo
 * como `app.redis` e fechá-lo junto com a aplicação — importar daqui evita
 * depender da ordem de carga dos plugins, que é alfabética e colocaria o
 * `redis.ts` depois do `@rate-limit.ts`.
 */
export const redisClient = new Redis(env.REDIS_URL, redisConfig);
