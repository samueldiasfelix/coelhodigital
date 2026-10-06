import argon2 from 'argon2';
import type { HashPasswordProvider } from './hash-password.interface';

/**
 * Hash de senha com argon2.
 *
 * Os padrões da lib são o argon2id com custo já adequado, então não são
 * sobrescritos aqui: mexer nos parâmetros sem medir só troca segurança por
 * latência de login, ou o contrário. O hash resultante carrega algoritmo,
 * custo e salt no próprio texto — é o que permite subir o custo depois sem
 * invalidar o que já está gravado.
 */
export const argon2HashPassword: HashPasswordProvider = {
	async hash(password: string): Promise<string> {
		return argon2.hash(password);
	},

	async verify(password: string, hash: string): Promise<boolean> {
		try {
			return await argon2.verify(hash, password);
		} catch {
			// A lib lança quando o hash está corrompido ou em formato que ela não
			// reconhece. Para quem chama isso é o mesmo que senha errada — e
			// deixar vazar viraria 500 numa tela de login.
			return false;
		}
	},
};
