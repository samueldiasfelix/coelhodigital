import { AppError } from '#/shared/errors/app.error';

/**
 * Erros do vínculo com o Google. Status e mensagem idênticos aos das chamadas a
 * `Unauthorized(...)` / `Conflict(...)` / `NotFound(...)` anteriores — a
 * resposta HTTP não muda.
 */

/**
 * `state` ausente, divergente do cookie ou com intenção desconhecida.
 *
 * Na prática é quase sempre benigno — link de callback aberto de novo, aba
 * antiga, cookie expirado entre o redirect e a volta. Mas é também exatamente o
 * que se vê num ataque de account linking, em que alguém tenta entregar ao
 * nosso callback um `code` obtido na conta dele. Por isso 401, e não 400: o
 * pedido está bem formado, o que falta é prova de que este navegador iniciou o
 * fluxo.
 */
export class InvalidOAuthStateError extends AppError {
	constructor() {
		super(
			'Fluxo de autenticação inválido ou expirado. Tente entrar novamente.',
			401,
			'INVALID_OAUTH_STATE',
		);
	}
}

/** Era: `Unauthorized('Conta vinculada a um usuário inexistente.')` */
export class LinkedUserNotFoundError extends AppError {
	constructor(userId: string) {
		super(
			'Conta vinculada a um usuário inexistente.',
			401,
			'LINKED_USER_NOT_FOUND',
			{
				userId,
			},
		);
	}
}

/**
 * Era: `Conflict('O Google não confirmou este e-mail...')`
 *
 * Sem `email_verified`, qualquer um criaria uma conta Google com o e-mail
 * alheio e cairia direto na conta existente da vítima.
 */
export class GoogleEmailNotVerifiedError extends AppError {
	constructor() {
		super(
			'O Google não confirmou este e-mail. Entre com o código enviado por e-mail para vincular sua conta.',
			409,
			'GOOGLE_EMAIL_NOT_VERIFIED',
		);
	}
}

/** Era: `Conflict('Esta conta Google já está vinculada a outro usuário.')` */
export class GoogleAccountTakenError extends AppError {
	constructor(providerAccountId: string) {
		super(
			'Esta conta Google já está vinculada a outro usuário.',
			409,
			'GOOGLE_ACCOUNT_TAKEN',
			{ providerAccountId },
		);
	}
}

/** Era: `Conflict('Você já possui uma conta Google vinculada...')` */
export class GoogleAccountAlreadyLinkedError extends AppError {
	constructor() {
		super(
			'Você já possui uma conta Google vinculada. Desvincule a atual antes de conectar outra.',
			409,
			'GOOGLE_ACCOUNT_ALREADY_LINKED',
		);
	}
}

/** Era: `NotFound('Nenhuma conta Google vinculada a este usuário.')` */
export class GoogleAccountNotLinkedError extends AppError {
	constructor() {
		super(
			'Nenhuma conta Google vinculada a este usuário.',
			404,
			'GOOGLE_ACCOUNT_NOT_LINKED',
		);
	}
}

/**
 * Era: `Conflict('Confirme seu e-mail antes de desvincular o Google...')`
 *
 * Quem entrou pelo Google com e-mail não confirmado não tem
 * `email_verified_at`, e o login por OTP exige provar posse do e-mail. Remover
 * o único vínculo trancaria essa pessoa para fora.
 */
export class GoogleOnlyAccessMethodError extends AppError {
	constructor() {
		super(
			'Confirme seu e-mail antes de desvincular o Google — ele é seu único meio de acesso.',
			409,
			'GOOGLE_ONLY_ACCESS_METHOD',
		);
	}
}
