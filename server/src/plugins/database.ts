import fp from 'fastify-plugin';
import { db, pool } from '#//database/client';

/**
 * Amarra o pool do MySQL ao ciclo de vida da aplicação.
 *
 * Faz duas coisas que o `client.ts` sozinho não faz: valida a conexão na subida
 * e fecha o pool no encerramento.
 *
 * O ping não é enfeite: sem ele a aplicação sobe feliz com credencial errada ou
 * banco fora do ar, e a falha só aparece na primeira requisição que tocar o
 * banco — como um 500 solto, longe da causa. Lançar aqui aborta o boot, que é o
 * momento certo de descobrir isso.
 *
 * O `app.db` é para quem tem o `app` na mão (um health check, por exemplo). Os
 * repositories continuam importando `db` de `#//database/client` direto: é a
 * mesma instância, e um acessor global no meio só trocaria um import explícito
 * por um erro de runtime quando alguém o usasse fora da aplicação.
 */
export default fp(
	async (app) => {
		try {
			// `getConnection` + `ping` força o pool a abrir uma conexão de verdade.
			// Um `SELECT 1` faria o mesmo, mas passaria pelo parser do MySQL à toa.
			const connection = await pool.getConnection();
			await connection.ping();
			connection.release();

			app.log.info('Banco de dados conectado.');
		} catch (error) {
			app.log.error(error, 'Falha ao conectar no banco de dados.');

			// Aborta o boot: subir sem banco é subir para responder 500.
			throw error;
		}

		app.decorate('db', db);

		// Encerramento gracioso. Vale notar que hoje **nada chama `app.close()`** —
		// o `server.ts` não trata `SIGTERM` nem `SIGINT`, então na prática o
		// processo morre de forma abrupta. O hook fica pronto para o dia em que
		// isso existir, como o `closeClient` do `redis.ts`.
		app.addHook('onClose', async () => {
			app.log.info('Fechando o pool de conexões do banco de dados...');
			await pool.end();
		});
	},
	{ name: 'database' },
);
