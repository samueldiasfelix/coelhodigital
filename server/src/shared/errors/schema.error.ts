import { z } from 'zod';

/**
 * Formato de resposta de erro da API — o envelope que o `error-handler` emite
 * para qualquer erro.
 *
 * - `code`: identificador estável em `SCREAMING_SNAKE` (`EMAIL_ALREADY_VERIFIED`,
 *   `VALIDATION_ERROR`). É o campo em que o cliente **ramifica a lógica**; a
 *   `message` é texto para humano e pode ser reescrita sem aviso.
 * - `errors`: presente só em falhas de validação (`ZodError`), uma entrada por
 *   campo, para o formulário mapear o erro ao input.
 *
 * O `statusCode` fica **fora do corpo de propósito**: já está na linha de status
 * HTTP, e duplicá-lo criaria duas fontes de verdade que podem divergir.
 *
 * Declare-o nos schemas de resposta das rotas (`response: { 400: ... }`) para
 * que a documentação Scalar em `/docs` descreva os erros possíveis.
 *
 * @example
 * reply.status(400).send({
 *   code: 'VALIDATION_ERROR',
 *   message: 'Erro de validação.',
 *   errors: [{ path: ['email'], message: 'E-mail inválido' }],
 * } satisfies ErrorResponse);
 */
export const errorResponseSchema = z.object({
	code: z.string(),
	message: z.string(),
	errors: z
		.array(
			z.object({
				path: z.array(z.string()),
				message: z.string(),
			}),
		)
		.optional(),
});

export type ErrorResponse = z.infer<typeof errorResponseSchema>;
