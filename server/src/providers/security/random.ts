import { randomBytes, randomInt } from 'node:crypto';

import { DEFAULT_OTP_LENGTH, DEFAULT_TOKEN_SIZE } from './constants';

/**
 * Gera um código numérico criptograficamente seguro.
 *
 * Exemplo:
 * 483921
 */
export function generateNumericCode(length = DEFAULT_OTP_LENGTH): string {
	return Array.from({ length }, () => randomInt(0, 10)).join('');
}

/**
 * Gera um token hexadecimal criptograficamente seguro.
 *
 * 32 bytes = 64 caracteres hexadecimais.
 */
export function generateSecureToken(size = DEFAULT_TOKEN_SIZE): string {
	return randomBytes(size).toString('hex');
}
