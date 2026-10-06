import helmet from '@fastify/helmet';
import fp from 'fastify-plugin';
import { helmetConfig } from '#/config/helmet';

export default fp(
	async (app) => {
		await app.register(helmet, helmetConfig);
	},
	{ name: 'helmet' },
);
