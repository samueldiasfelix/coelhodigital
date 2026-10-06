import { mail } from '#/providers/mail';
import { generateNumericCode, hashToken } from '#/providers/security';

import type { RequestLoginCodeInput } from '../login.interface';
import { loginRepository } from '../login.repository';
import {
	LOGIN_CODE_RESEND_COOLDOWN_SECONDS,
	LOGIN_CODE_TTL_MINUTES,
	loginCodePayload,
} from '../login.util';
import { loginCodeEmail } from '../mails/send-login-code.mail';

/**
 * Emite um OTP e o envia por e-mail.
 *
 * Dentro do cooldown a função sai sem emitir nada — e devolve a mesma
 * mensagem, para que o cliente não distinga os dois caminhos.
 *
 * A resposta também não varia com a existência da conta: mudar a mensagem
 * entregaria ao atacante quais endereços estão cadastrados.
 *
 * @param input - E-mail já normalizado pelo `requestLoginCodeSchema`.
 * @returns Mensagem fixa de envio.
 */
export async function requestLoginCode({ email }: RequestLoginCodeInput) {
	const recent = await loginRepository.hasRecentToken(
		email,
		LOGIN_CODE_RESEND_COOLDOWN_SECONDS,
	);

	if (recent) {
		return { message: 'Enviamos um código de acesso para o seu e-mail.' };
	}

	await loginRepository.deleteByEmail(email);

	const code = generateNumericCode(6);

	await loginRepository.createToken({
		email,
		tokenHash: hashToken(loginCodePayload(email, code)).toString('hex'),
		expiresAt: new Date(Date.now() + LOGIN_CODE_TTL_MINUTES * 60_000),
	});

	await mail.send({ to: email, ...loginCodeEmail({ code }) });

	return { message: 'Enviamos um código de acesso para o seu e-mail.' };
}
