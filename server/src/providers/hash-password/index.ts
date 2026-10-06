import { argon2HashPassword } from './argon2.provider';

export type * from './hash-password.interface';

/**
 * Implementação de hash de senha em uso.
 *
 * Substitui o antigo `shared/utils/password.ts`, que fazia a mesma coisa
 * chamando o argon2 direto, sem contrato.
 */
export const hashPassword = argon2HashPassword;
