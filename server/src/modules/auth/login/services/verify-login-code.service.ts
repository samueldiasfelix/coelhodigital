import { verifyToken } from '#/providers/security';
import { isActiveUser } from '#/shared/policies/is-active-user.policy';

import { createSession } from '../../session/services';
import { AccountDisabledError } from '../../session/session.error';
import { sessionRepository } from '../../session/session.repository';
import {
	InvalidLoginCodeError,
	LoginCodeAttemptsExceededError,
} from '../login.error';
import type { VerifyLoginCodeContext } from '../login.interface';
import { loginRepository } from '../login.repository';
import { loginCodePayload, MAX_LOGIN_CODE_ATTEMPTS } from '../login.util';

/**
 * Valida o OTP, cria o usuário se ainda não existir e delega a abertura da
 * sessão a `createSession`.
 *
 * O e-mail já chega normalizado pelo `verifyLoginCodeSchema`.
 *
 * @param context - E-mail, código e o contexto da requisição (IP, user-agent, `reply`).
 * @returns A sessão criada, com o cookie de autenticação já gravado no `reply`.
 * @throws {InvalidLoginCodeError} Código ausente, expirado ou errado — os três
 * casos devolvem a mesma resposta, para não contar ao atacante se o e-mail tem
 * um código em aberto.
 * @throws {LoginCodeAttemptsExceededError} Limite de tentativas do código estourado.
 * @throws {AccountDisabledError} A conta existe, mas está desativada.
 */
export async function verifyLoginCode({
	email,
	code,
	ipAddress,
	userAgent,
	reply,
}: VerifyLoginCodeContext) {
	const token = await loginRepository.findActiveByEmail(email);

	if (!token) {
		throw new InvalidLoginCodeError();
	}

	if (token.attempts >= MAX_LOGIN_CODE_ATTEMPTS) {
		// Queima o código: continuar aceitando tentativas depois do limite
		// tornaria o contador inútil.
		await loginRepository.deleteByEmail(email);
		throw new LoginCodeAttemptsExceededError();
	}

	// `verifyToken` refaz o HMAC-SHA256 e compara em tempo constante. O hash é
	// guardado em hex, então volta a Buffer antes da comparação.
	if (
		!verifyToken(
			loginCodePayload(email, code),
			Buffer.from(token.tokenHash, 'hex'),
		)
	) {
		await loginRepository.incrementAttempts(token.id);
		throw new InvalidLoginCodeError();
	}

	await loginRepository.consume(token.id);

	const existing = await sessionRepository.findUserByEmail(email);

	// Só barra quem existe e está desativado: e-mail sem conta segue para o
	// cadastro logo abaixo.
	if (existing && !isActiveUser(existing)) {
		throw new AccountDisabledError();
	}

	// Acertar o código prova posse do e-mail — daí o usuário já nascer (ou
	// passar a ser) verificado, sem uma segunda rodada de confirmação.
	const user =
		existing ??
		(await sessionRepository.createUser({
			name: email.split('@')[0] ?? email,
			email,
			emailVerified: true,
		}));

	if (existing && !existing.emailVerifiedAt) {
		await sessionRepository.markEmailVerified(existing.id);
	}

	return createSession({
		user,
		method: 'otp',
		ipAddress,
		userAgent,
		reply,
	});
}
