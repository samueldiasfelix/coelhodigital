import fp from 'fastify-plugin';
import { ZodError } from 'zod';
import { AppError } from '#/shared/errors/app.error';
import type { ErrorResponse } from '#/shared/errors/schema.error';

/**
 * O `fp()` não é opcional aqui: sem ele o autoload encapsula este plugin, e o
 * `setErrorHandler` passa a valer só para o escopo interno — que não tem rota
 * nenhuma. O handler existia e nunca era chamado; os erros caíam no formato
 * padrão do Fastify e só *pareciam* certos nas rotas que declaram aquele status
 * no schema, porque o serializer do Zod recortava a resposta para `{ message }`.
 *
 * A ordem de carga também importa: o Fastify resolve o error handler no momento
 * em que a **rota** é registrada, não no momento do erro, então rota criada
 * antes deste plugin fica presa ao handler padrão para sempre. Quem registra
 * rotas próprias (`swagger`) declara este `name` em `dependencies` — o autoload
 * carrega a dependência primeiro, e a garantia deixa de depender da ordem
 * alfabética dos arquivos.
 */
export default fp(
	async (app) => {
		// Rota inexistente não passa pelo `setErrorHandler` — o Fastify tem um
		// caminho próprio para ela, então o 404 precisa montar o envelope à mão.
		app.setNotFoundHandler((request, reply) => {
			return reply.status(404).send({
				code: 'NOT_FOUND',
				message: `Rota ${request.method} ${request.url} não encontrada.`,
			} satisfies ErrorResponse);
		});

		app.setErrorHandler((error, _request, reply) => {
			// 1. Trata erros conhecidos da aplicação
			if (error instanceof AppError) {
				return reply.status(error.statusCode).send({
					code: error.code,
					message: error.message,
				} satisfies ErrorResponse);
			}

			// 2. Trata erros de validação do Zod. Cada issue vira `{ path, message }`
			// — `issue.path` pode conter índices numéricos, normalizados para string
			// porque o `errorResponseSchema` declara `path: string[]`.
			if (error instanceof ZodError) {
				return reply.status(400).send({
					code: 'VALIDATION_ERROR',
					message: 'Erro de validação.',
					errors: error.issues.map((issue) => ({
						path: issue.path.map(String),
						message: issue.message,
					})),
				} satisfies ErrorResponse);
			}

			// 3. Erros do Fastify e dos plugins, que já trazem o status certo.
			//
			// Sem este bloco tudo aqui virava 500: o 429 do rate limit, o 403 do CSRF,
			// o 413 do multipart, o 400 de JSON malformado. O cliente recebia "erro
			// interno do servidor" para situações que ele mesmo causou e poderia
			// corrigir — e o log enchia de falso alarme.
			//
			// Só 4xx: um 5xx vindo de plugin é falha nossa e merece o tratamento de
			// erro inesperado logo abaixo, com log e mensagem genérica.
			const { statusCode, code } = error as {
				statusCode?: unknown;
				code?: unknown;
			};

			if (
				typeof statusCode === 'number' &&
				statusCode >= 400 &&
				statusCode < 500
			) {
				return reply.status(statusCode).send({
					// Plugins do Fastify trazem um `code` próprio (`FST_ERR_...`); o
					// fallback cobre o raro 4xx que não declara um.
					code: typeof code === 'string' ? code : 'REQUEST_ERROR',
					message:
						error instanceof Error ? error.message : 'Requisição inválida.',
				} satisfies ErrorResponse);
			}

			// 4. Trata erros inesperados
			app.log.error(error);
			return reply.status(500).send({
				code: 'INTERNAL_SERVER_ERROR',
				message: 'Erro interno do servidor.',
			} satisfies ErrorResponse);
		});
	},
	{ name: 'error-handler' },
);
