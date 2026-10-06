import cookie from '@fastify/cookie';
import fp from 'fastify-plugin';
import { cookieConfig } from '#/config/cookie';

/**
 * Base de tudo que usa cookie: `jwt` (lê o `token` assinado), `csrf` (o par
 * segredo/token) e `auth` (o `state` do OAuth). Todos declaram este plugin em
 * `dependencies`, então o autoload o carrega antes deles — a ordem não depende
 * mais do nome do arquivo.
 */
export default fp(
	async (app) => {
		app.register(cookie, cookieConfig);
	},
	{ name: 'cookie' },
);
