import { z } from 'zod';

/**
 * Valida parâmetro de rota `:id` como UUID.
 *
 * @example
 * app.get('/users/:id', (req) => {
 *   const { id } = idParamSchema.parse(req.params);
 * });
 */
export const idParamSchema = z.object({
	id: z.uuid(),
});

/**
 * Valida query string de listagem: paginação, busca e ordenação.
 * Aplica defaults quando os campos vêm ausentes.
 *
 * @example
 * // GET /users?page=2&limit=20&search=ana&order=asc
 * const { page, limit, search, sortBy, order } = paginationSchema.parse(req.query);
 * // { page: 2, limit: 20, search: 'ana', sortBy: 'createdAt', order: 'asc' }
 */
export const paginationSchema = z.object({
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(100).default(10),
	search: z.string().optional(),
	sortBy: z.string().default('createdAt'),
	order: z.enum(['asc', 'desc']).default('desc'),
});

/**
 * Envelopa um schema de item em uma resposta paginada (`data` + `meta`).
 *
 * @param itemSchema - Schema de um item individual da lista.
 * @returns Schema com `data: T[]` e `meta` contendo total, page, limit e totalPages.
 *
 * @example
 * const paginatedUsersSchema = paginationResponseSchema(userSchema);
 * type PaginatedUsers = z.infer<typeof paginatedUsersSchema>;
 *
 * // Útil também para o schema de resposta em rotas tipadas:
 * // { schema: { response: { 200: paginatedUsersSchema } } }
 */
export const paginationResponseSchema = <T extends z.ZodType>(itemSchema: T) =>
	z.object({
		data: z.array(itemSchema),
		meta: z.object({
			total: z.int(),
			page: z.int(),
			limit: z.int(),
			totalPages: z.int(),
		}),
	});

/**
 * Filtro de período para queries. Ambas as datas são opcionais, mas se
 * as duas forem informadas, `endDate` não pode ser anterior a `startDate`.
 *
 * @example
 * // GET /orders?startDate=2026-01-01&endDate=2026-01-31
 * const { startDate, endDate } = dateRangeSchema.parse(req.query);
 */
export const dateRangeSchema = z
	.object({
		startDate: z.coerce.date().optional(),
		endDate: z.coerce.date().optional(),
	})
	.refine((d) => !d.startDate || !d.endDate || d.endDate >= d.startDate, {
		message: 'A data final não pode ser menor que a data inicial',
		path: ['endDate'],
	});

/**
 * Booleano vindo de query string. Aceita 'true'/'false', '1'/'0', 'yes'/'no'
 * (case-insensitive). Use `z.stringbool()` — `z.coerce.boolean()` converteria
 * a string 'false' em `true`.
 *
 * @example
 * const querySchema = z.object({ active: queryBooleanSchema });
 * querySchema.parse({ active: 'false' }); // { active: false }
 */
export const queryBooleanSchema = z.stringbool().optional();

/**
 * Resposta de sucesso sem payload, para operações como DELETE ou ações
 * que só precisam confirmar a execução.
 *
 * @example
 * reply.send({ message: 'Usuário removido com sucesso' });
 */
export const messageResponseSchema = z.object({
	message: z.string(),
});

export type IdParam = z.infer<typeof idParamSchema>;
export type PaginationParams = z.infer<typeof paginationSchema>;
export type PaginationResponse<T extends z.ZodType> = z.infer<
	ReturnType<typeof paginationResponseSchema<T>>
>;
export type DateRange = z.infer<typeof dateRangeSchema>;
export type MessageResponse = z.infer<typeof messageResponseSchema>;
