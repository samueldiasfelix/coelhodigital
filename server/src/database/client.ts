import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { env } from '#/config/env';
import * as schema from './schemas';

/**
 * Pool de conexões e instância do Drizzle.
 *
 * Vive em `core/` — e não em `config/` — porque importar este arquivo tem
 * efeito colateral: o pool é criado no import. `config/` guarda valores lidos
 * do ambiente; conexão aberta é infraestrutura. Além disso, o client precisa do
 * schema (`core/database/schema`), e `config/` não pode importar de `core/` sem
 * inverter a direção das camadas (`modules → shared → core → config`).
 */
export const pool = mysql.createPool({
	uri: env.DATABASE_URL,
	waitForConnections: true,
	connectionLimit: 10,
	queueLimit: 0,
});

export const db = drizzle(pool, { schema, mode: 'default' });
