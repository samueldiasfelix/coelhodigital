import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '#/config/env';

/**
 * Gera um HMAC-SHA256 do token usando o `TOKEN_SECRET` do servidor.
 *
 * HMAC com segredo, e não `createHash` puro, por causa de segredos de baixa
 * entropia — um OTP de 6 dígitos tem só 1 milhão de combinações. Com SHA-256
 * simples, quem vazasse o banco pré-computaria os 10⁶ hashes e reverteria cada
 * `token_hash` para o código em segundos. Sem o `TOKEN_SECRET`, que não está no
 * dump, esse ataque não sai do papel.
 *
 * A saída são 32 bytes (BINARY(32)); use `.toString('hex')` para guardar em
 * coluna de texto (64 chars).
 */
export function hashToken(token: string): Buffer {
	return createHmac('sha256', env.TOKEN_SECRET).update(token).digest();
}

/**
 * Compara um token em texto com o hash salvo, em tempo constante.
 *
 * A checagem de tamanho vem antes do `timingSafeEqual` porque ele lança quando
 * os buffers têm comprimentos diferentes — um `token_hash` truncado ou
 * corrompido no banco viraria exceção em vez de simplesmente falhar a
 * verificação. O tamanho de um hash não é segredo, então comparar antes não
 * abre brecha de timing.
 */
export function verifyToken(token: string, hash: Buffer): boolean {
	const currentHash = hashToken(token);

	if (currentHash.length !== hash.length) {
		return false;
	}

	return timingSafeEqual(currentHash, hash);
}
