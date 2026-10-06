import type { FastifyMultipartOptions } from '@fastify/multipart';

/**
 * Limites de upload.
 *
 * Todos os campos de `limits` são teto do Busboy, aplicados enquanto o corpo é
 * lido — o que estoura é recusado antes de virar arquivo em memória. Mexer
 * neles é decisão de produto (que tamanho de imagem o usuário pode enviar),
 * então ficam num só lugar em vez de espalhados por rota.
 *
 * `throwFileSizeLimit: true` faz o excesso virar erro em vez de arquivo
 * truncado: sem ele, um upload acima do limite chegaria cortado ao handler,
 * como se estivesse íntegro.
 */
export const multipartConfig: FastifyMultipartOptions = {
	attachFieldsToBody: false,
	throwFileSizeLimit: true,
	limits: {
		fieldNameSize: 100,
		fieldSize: 10 * 1024,
		fields: 20,
		files: 5,
		fileSize: 10 * 1024 * 1024,
		parts: 25,
		headerPairs: 2000,
	},
};
