/**
 * Teto global por IP. É rede de proteção, não a defesa dos endpoints sensíveis
 * — esses declaram o próprio limite via `config.rateLimit` na rota, que
 * sobrescreve estes valores.
 *
 * O `errorResponseBuilder` **não** vive aqui: ele constrói um erro de
 * `core/errors`, e `config/` é a ponta da cadeia de camadas — não pode importar
 * de `core/`. Comportamento fica no plugin; aqui só os valores.
 *
 * O store é o Redis (ver `plugins/rate-limit.ts`), então o contador é
 * compartilhado entre instâncias — com store em memória o limite efetivo viraria
 * `max × número de instâncias`.
 */
export const rateLimitConfig = {
	global: true,
	max: 100,
	timeWindow: '1 minute',
	// Headers `RateLimit-*` do draft da IETF, em vez dos `X-RateLimit-*` legados.
	enableDraftSpec: true,

	/**
	 * Redis fora do ar deixa de contar requisições em vez de derrubar a API.
	 *
	 * Sem isto, uma indisponibilidade do store vira 500 em **toda** requisição:
	 * o rate limiter deixaria a aplicação inteira de pé no chão para proteger
	 * contra excesso de uso.
	 *
	 * A degradação é aceitável aqui porque as defesas que realmente importam
	 * neste projeto não dependem do Redis — o teto de tentativas do OTP
	 * (`attempts`) e o cooldown de reenvio moram no MySQL. O que se perde é o
	 * teto genérico por IP.
	 */
	skipOnError: true,

	/** Prefixo das chaves. Explícito para não colidir com outro uso do mesmo Redis. */
	nameSpace: 'coelho-rate-limit:',
};
