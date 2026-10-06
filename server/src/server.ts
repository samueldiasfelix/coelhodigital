import { env } from '#/config/env';
import { app } from './app';

const start = async () => {
	try {
		await app.listen({ port: env.PORT, host: env.HOST });
		// app.log.info(`Server running on http://${env.HOST}:${env.PORT}`);
		app.log.info(`Documentation: http://localhost:${env.PORT}/docs`);
	} catch (err) {
		app.log.error(err);
		process.exit(1);
	}
};

start();
