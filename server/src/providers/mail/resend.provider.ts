import { Resend } from 'resend';
import { env } from '#/config/env';
import { BadGateway } from '#/shared/errors/http.error';
import type { MailProvider, SendMailInput, SentMail } from './mail.interface';

/**
 * Client do Resend. Fica privado ao arquivo de propósito: quem precisa enviar
 * e-mail usa `mail.send`, que já traduz falha do provedor em `BadGateway`.
 * Exportar o client cru abriria caminho para chamadas sem esse tratamento.
 */
const resendClient = new Resend(env.RESEND_API_KEY);

export const resendMail: MailProvider = {
	/**
	 * Envia um e-mail através do Resend.
	 *
	 * @param input Destinatário, assunto e conteúdo já montados pelo template.
	 * @returns Id do envio, para rastreio.
	 * @throws {AppError} 502 se o provedor recusar o envio.
	 */
	async send(input: SendMailInput): Promise<SentMail> {
		const { data, error } = await resendClient.emails.send({
			from: input.from ?? env.MAIL_FROM,
			to: input.to,
			subject: input.subject,
			html: input.html,
			text: input.text,
			replyTo: input.replyTo,
		});

		if (error) {
			// A mensagem crua do provedor vai em `details`, que o `error-handler`
			// loga e **não** envia ao cliente — ela costuma citar domínio e
			// remetente configurados na conta.
			throw BadGateway('Falha no serviço de e-mail.', {
				name: error.name,
				message: error.message,
			});
		}

		// O Resend só devolve `data: null` junto de um `error`, já tratado acima.
		// O `if` existe para o TypeScript, que não conhece essa exclusividade.
		if (!data) {
			throw BadGateway('Falha no serviço de e-mail.', 'envio sem resposta');
		}

		return { id: data.id };
	},
};
