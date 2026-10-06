import { resendMail } from './resend.provider';

export type * from './mail.interface';

/**
 * Implementação de e-mail em uso.
 *
 * Quem consome importa `mail` daqui, e não `resend.provider` direto — trocar de
 * fornecedor vira uma linha neste arquivo.
 */
export const mail = resendMail;
