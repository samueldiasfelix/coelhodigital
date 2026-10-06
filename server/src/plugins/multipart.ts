import multipart from '@fastify/multipart';
import fp from 'fastify-plugin';
import { multipartConfig } from '#/config/multipart';

export default fp(
	async (app) => {
		await app.register(multipart, multipartConfig);
	},
	{ name: 'multipart' },
);
