/** Janela de validade do código. Curta o bastante para limitar o estrago. */
export const LOGIN_CODE_TTL_MINUTES = 10;

/**
 * Intervalo mínimo entre duas emissões para o mesmo e-mail.
 *
 * Existe porque emitir um código invalida o anterior: sem cooldown, qualquer um
 * mantém a vítima trancada para fora pedindo códigos em loop, cada pedido
 * matando o código que ela acabou de receber. O rate limit por IP não cobre
 * isso — o atacante troca de IP, o e-mail alvo continua o mesmo.
 *
 * 60s é folgado o bastante para não atrapalhar quem não recebeu o e-mail e
 * clicou em "reenviar".
 */
export const LOGIN_CODE_RESEND_COOLDOWN_SECONDS = 60;

/**
 * Teto de tentativas por código. Com 6 dígitos são 1 milhão de combinações:
 * sem travar, um atacante com um script acerta em minutos.
 */
export const MAX_LOGIN_CODE_ATTEMPTS = 5;

/**
 * Monta o valor que passa pelo hash (`hashToken`/`verifyToken`).
 *
 * O e-mail entra junto com o código: sem ele o hash seria função só dos 6
 * dígitos, e dois usuários que sorteassem o mesmo código gerariam o mesmo
 * `token_hash` — o segundo insert bateria na unique da coluna.
 *
 * Emissão e verificação precisam montar essa string do mesmo jeito, por isso
 * ela vive num lugar só.
 *
 * @param email - E-mail já normalizado em minúsculas.
 * @param code - OTP de 6 dígitos.
 * @returns O payload no formato `email:code`.
 */
export function loginCodePayload(email: string, code: string): string {
	return `${email}:${code}`;
}
