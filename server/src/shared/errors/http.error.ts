import { AppError } from './app.error';

/**
 * Cria um erro de **Requisição Inválida (400)**.
 * Usado quando os dados enviados pelo cliente são incorretos ou malformados.
 * @param msg Mensagem de erro
 */
export const BadRequest = (msg: string, details?: unknown) =>
	new AppError(msg, 400, 'BAD_REQUEST', details);

/**
 * Cria um erro de **Não Autorizado (401)**.
 * Usado quando o cliente não possui credenciais válidas para acessar o recurso.
 * @param msg Mensagem de erro
 */
export const Unauthorized = (msg: string, details?: unknown) =>
	new AppError(msg, 401, 'UNAUTHORIZED', details);

/**
 * Cria um erro de **Acesso Proibido (403)**.
 * Usado quando o cliente possui credenciais, mas não tem permissão para acessar o recurso.
 * @param msg Mensagem de erro
 */
export const Forbidden = (msg: string, details?: unknown) =>
	new AppError(msg, 403, 'FORBIDDEN', details);

/**
 * Cria um erro de **Recurso Não Encontrado (404)**.
 * Usado quando o recurso solicitado não existe ou não foi localizado.
 * @param msg Mensagem de erro
 */
export const NotFound = (msg: string, details?: unknown) =>
	new AppError(msg, 404, 'NOT_FOUND', details);

/**
 * Cria um erro de **Conflito (409)**.
 * Usado quando há conflito no estado atual do recurso (ex.: duplicidade).
 * @param msg Mensagem de erro
 */
export const Conflict = (msg: string, details?: unknown) =>
	new AppError(msg, 409, 'CONFLICT', details);

/**
 * Cria um erro de **Entidade Não Processável (422)**.
 * Usado quando os dados enviados são válidos sintaticamente, mas inválidos semanticamente.
 * @param msg Mensagem de erro
 */
export const UnprocessableEntity = (msg: string, details?: unknown) =>
	new AppError(msg, 422, 'UNPROCESSABLE_ENTITY', details);

/**
 * Cria um erro de **Muitas Requisições (429)**.
 * Usado quando o cliente excede o limite de requisições permitido.
 * @param msg Mensagem de erro
 */
export const TooManyRequests = (msg: string, details?: unknown) =>
	new AppError(msg, 429, 'TOO_MANY_REQUESTS', details);

/**
 * Cria um erro de **Erro Interno do Servidor (500)**.
 * Usado para falhas inesperadas no servidor.
 * @param msg Mensagem de erro
 */
export const InternalServerError = (msg: string, details?: unknown) =>
	new AppError(msg, 500, 'INTERNAL_SERVER_ERROR', details);

/**
 * Cria um erro de **Gateway Inválido (502)**.
 * Usado quando um serviço externo retorna uma resposta inválida (ex.: Resend, Cloudinary).
 * @param msg Mensagem de erro
 */
export const BadGateway = (msg: string, details?: unknown) =>
	new AppError(msg, 502, 'BAD_GATEWAY', details);

/**
 * Cria um erro de **Serviço Indisponível (503)**.
 * Usado quando o servidor está temporariamente sobrecarregado ou em manutenção.
 * @param msg Mensagem de erro
 */
export const ServiceUnavailable = (msg: string, details?: unknown) =>
	new AppError(msg, 503, 'SERVICE_UNAVAILABLE', details);
