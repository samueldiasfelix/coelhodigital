import { AppError } from '#/shared/errors/app.error';

/**
 * Erros da verificação de e-mail. Status e mensagem idênticos aos das chamadas
 * a `BadRequest(...)` / `Conflict(...)` anteriores — a resposta HTTP não muda.
 */

/**
 * Era: `BadRequest('Link inválido ou expirado.')`
 *
 * Cobre token inexistente, expirado e usuário apagado: os três casos usavam a
 * mesma mensagem antes da extração.
 */
export class InvalidVerificationLinkError extends AppError {
	constructor() {
		super('Link inválido ou expirado.', 400, 'INVALID_VERIFICATION_LINK');
	}
}
export class EmailAlreadyVerifiedError extends AppError {
	constructor() {
		super('Seu e-mail já está verificado.', 409, 'EMAIL_ALREADY_VERIFIED');
	}
}

export class EmailChangedSinceRequestError extends AppError {
	constructor() {
		super(
			'Seu e-mail mudou desde o pedido. Solicite um novo link.',
			409,
			'EMAIL_CHANGED_SINCE_REQUEST',
		);
	}
}
