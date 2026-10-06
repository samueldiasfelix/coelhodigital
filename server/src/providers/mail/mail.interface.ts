/**
 * Contrato de envio de e-mail.
 *
 * Neutro de propósito: nenhum tipo do SDK do provedor aparece aqui. Os
 * use-cases montam o conteúdo com os templates de `emails/` e despacham por
 * este contrato, sem saber quem entrega.
 */

export interface SendMailInput {
	/** Destinatário, ou lista deles. */
	to: string | string[];

	subject: string;

	/** Corpo em HTML. */
	html: string;

	/**
	 * Corpo alternativo em texto puro. Opcional no contrato, mas os templates
	 * do projeto sempre mandam: e-mail só-HTML pontua pior nos filtros de spam.
	 */
	text?: string;

	/**
	 * Remetente. Sem valor, o provider usa `env.MAIL_FROM` — que é o caso de
	 * todo envio hoje. Só preencha para fugir do remetente padrão.
	 */
	from?: string;

	/** Endereço de resposta, quando diferente do remetente. */
	replyTo?: string | string[];
}

export interface SentMail {
	/** Id do envio no provedor, para rastrear a entrega depois. */
	id: string;
}

export interface MailProvider {
	send(input: SendMailInput): Promise<SentMail>;
}
