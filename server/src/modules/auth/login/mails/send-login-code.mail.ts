import { env } from '#/config/env';

import { LOGIN_CODE_TTL_MINUTES } from '../login.util';

/** Dados do template do código de acesso. */
export interface LoginCodeEmailInput {
	/** OTP de 6 dígitos, já sorteado pelo service. */
	code: string;
}

/**
 * Monta o e-mail com o código de acesso.
 *
 * Função pura: devolve o conteúdo e não envia nada. Quem despacha é o service,
 * via `mail.send` — assim o template não carrega I/O e pode ser conferido sem
 * tocar no provedor de e-mail.
 *
 * O `code` é gerado pela aplicação (6 dígitos), então não há interpolação de
 * conteúdo vindo do usuário aqui. Se algum dia entrar um dado externo neste
 * HTML, ele precisa ser escapado antes.
 *
 * @param input - O código a exibir.
 * @returns Assunto, corpo HTML e alternativa em texto puro.
 */
export function loginCodeEmail({ code }: LoginCodeEmailInput) {
	return {
		subject: `Seu código de acesso — ${env.APP_NAME}`,

		html: `
			<p>Use o código abaixo para entrar:</p>
			<p style="font-size:28px;letter-spacing:6px;font-weight:700">${code}</p>
			<p>Ele expira em ${LOGIN_CODE_TTL_MINUTES} minutos e só pode ser usado uma vez.</p>
			<p>Se você não pediu este código, ignore este e-mail.</p>
		`,

		// Alternativa em texto puro: e-mail só-HTML pontua pior nos filtros de
		// spam, e um código de acesso na caixa de spam trava o login por
		// completo — o usuário não tem outro caminho para entrar.
		text: [
			'Use o código abaixo para entrar:',
			'',
			code,
			'',
			`Ele expira em ${LOGIN_CODE_TTL_MINUTES} minutos e só pode ser usado uma vez.`,
			'Se você não pediu este código, ignore este e-mail.',
		].join('\n'),
	};
}
