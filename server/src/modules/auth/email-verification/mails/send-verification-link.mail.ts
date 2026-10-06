import { env } from '#/config/env';
import { EMAIL_VERIFICATION_LINK_TTL_MINUTES } from '../email-verification.util';

export interface VerificationLinkEmailInput {
	/** Link completo já com o token, montado pelo service. */
	url: string;
}

/**
 * Monta o e-mail com o link de verificação.
 *
 * Função pura: devolve o conteúdo e não envia nada. Quem despacha é o service,
 * via `resend.send` — assim o template não carrega I/O e pode ser conferido
 * sem tocar no provedor de e-mail.
 *
 * A `url` é montada pela aplicação e o token é hex, então não há dado do
 * usuário interpolado neste HTML. Se algum dia entrar, precisa ser escapado.
 */
export function verificationLinkEmail({ url }: VerificationLinkEmailInput) {
	return {
		subject: `Confirme seu e-mail — ${env.APP_NAME}`,

		html: `
			<p>Confirme seu e-mail clicando no botão abaixo:</p>
			<p><a href="${url}" style="display:inline-block;padding:12px 20px;background:#111;color:#fff;text-decoration:none;border-radius:6px">Confirmar e-mail</a></p>
			<p>Ou copie e cole este endereço no navegador:</p>
			<p>${url}</p>
			<p>O link expira em ${EMAIL_VERIFICATION_LINK_TTL_MINUTES} minutos e só pode ser usado uma vez.</p>
			<p>Se você não pediu esta confirmação, ignore este e-mail.</p>
		`,

		// Alternativa em texto puro: e-mail só-HTML pontua pior nos filtros de
		// spam, e o link na caixa de spam trava a confirmação.
		text: [
			'Confirme seu e-mail acessando o link abaixo:',
			'',
			url,
			'',
			`O link expira em ${EMAIL_VERIFICATION_LINK_TTL_MINUTES} minutos e só pode ser usado uma vez.`,
			'Se você não pediu esta confirmação, ignore este e-mail.',
		].join('\n'),
	};
}
