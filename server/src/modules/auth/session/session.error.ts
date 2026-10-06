import { AppError } from '#/shared/errors/app.error';

/**
 * Erros de sessão e de estado da conta.
 *
 * Ficam neste módulo — e não em cada módulo que os lança — porque `session` é
 * quem resolve o usuário (`sessionRepository`). Status e mensagem são idênticos
 * aos das chamadas a `Unauthorized(...)` que existiam antes: a resposta HTTP não
 * muda.
 */

/** Era: `Unauthorized('Sessão inválida.')` */
export class InvalidSessionError extends AppError {
	constructor() {
		super('Sessão inválida.', 401, 'INVALID_SESSION');
	}
}

/** Era: `Unauthorized('Esta conta está desativada.')` */
export class AccountDisabledError extends AppError {
	constructor() {
		super('Esta conta está desativada.', 401, 'ACCOUNT_DISABLED');
	}
}
