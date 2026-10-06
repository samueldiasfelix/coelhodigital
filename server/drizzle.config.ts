import { defineConfig } from 'drizzle-kit';
import { env } from '#/config/env';

export default defineConfig({
	out: './src/infra/database/migrations',
	schema: './src/infra/database/schemas/index.ts',
	dialect: 'mysql',
	dbCredentials: {
		url: env.DATABASE_URL,
	},
});
