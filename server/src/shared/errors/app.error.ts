/**
 * Classe base para erros conhecidos da aplicação.
 * Permite lançar exceções com status HTTP específicos que podem ser
 * capturados por um global error handler no Fastify.
 *
 * @example
 * throw new AppError('Usuário não encontrado', 404);
 */
export class AppError extends Error {
	/** Status HTTP do erro (ex: 400, 401, 404). */
	public readonly statusCode: number;

	/**
	 * Identificador estável em `SCREAMING_SNAKE`. É o que o frontend deve usar
	 * para decidir o que fazer — a `message` é texto para humanos e pode ser
	 * reescrita sem aviso.
	 */
	public readonly code: string;

	/**
	 * Contexto do erro para diagnóstico. **Não é enviado ao cliente**: fica
	 * disponível para o log do `error-handler`, então pode conter dado interno.
	 */
	public readonly details?: unknown;

	/**
	 * @param message Mensagem descritiva do erro.
	 * @param statusCode Código de status HTTP (padrão 400).
	 * @param code Identificador estável do erro (padrão `APP_ERROR`).
	 * @param details Contexto extra, apenas para log.
	 */
	constructor(
		message: string,
		statusCode = 400,
		code = 'APP_ERROR',
		details?: unknown,
	) {
		super(message);
		this.statusCode = statusCode;
		this.code = code;
		this.details = details;
		// `constructor.name` faz cada subclasse se identificar sozinha no stack
		// trace (`InvalidLoginCodeError: ...`), sem repetir a linha em cada uma.
		this.name = this.constructor.name;

		if (Error.captureStackTrace) {
			Error.captureStackTrace(this, this.constructor);
		}
	}
}
