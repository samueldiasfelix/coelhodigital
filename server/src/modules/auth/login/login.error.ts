import { AppError } from '#/shared/errors/app.error';

/**
 * Código ausente, expirado ou errado.
 *
 * Um único erro para os três casos: separá-los contaria ao atacante se o
 * e-mail tem um código em aberto. Pelo mesmo motivo o `code` também é único —
 * dois códigos distintos devolveriam a distinção que a mensagem esconde.
 */
export class InvalidLoginCodeError extends AppError {
	constructor() {
		super('Código inválido ou expirado.', 401, 'INVALID_LOGIN_CODE');
	}
}

/** Limite de tentativas do código estourado; o código foi queimado junto. */
export class LoginCodeAttemptsExceededError extends AppError {
	constructor() {
		super(
			'Muitas tentativas. Solicite um novo código.',
			429,
			'LOGIN_CODE_ATTEMPTS_EXCEEDED',
		);
	}
}
