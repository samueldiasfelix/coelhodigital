import { redisClient } from '#//providers/redis';
import { ServiceUnavailable } from '#/shared/errors/http.error';

/**
 * Denylist de JWTs revogados, no Redis.
 *
 * O dado é efêmero por natureza: uma revogação só precisa existir enquanto o
 * token que ela barra ainda seria aceito. Isso é exatamente um TTL, e o Redis
 * expira a chave sozinho — no MySQL era preciso uma rotina de limpeza que
 * ninguém chamava, então a tabela só crescia.
 *
 * A leitura roda em **toda** requisição autenticada. Trocar um `SELECT` com
 * índice por um `EXISTS` em memória tira uma ida ao banco do caminho mais
 * quente da API.
 *
 * Vive em `shared/` porque tem dois consumidores em camadas diferentes: o
 * `authenticate` de `plugins/jwt.ts`, que verifica, e o use-case de logout, que
 * revoga. `plugins/` não pode importar de `modules/`, então esta é a posição
 * mais à direita que os dois alcançam.
 */

/** Prefixo das chaves. Explícito para não colidir com outro uso do mesmo Redis. */
const KEY_PREFIX = 'coelho-revoked-token:';

function keyOf(jti: string): string {
	return `${KEY_PREFIX}${jti}`;
}

export const tokenDenylist = {
	/**
	 * Revoga um token até o momento em que ele expiraria sozinho.
	 *
	 * Guarda o `userId` como valor — não é usado na verificação, mas transforma
	 * um `GET` na chave numa resposta útil quando for preciso investigar de quem
	 * era a sessão.
	 *
	 * Idempotente: revogar duas vezes só reescreve a chave com o mesmo TTL.
	 */
	async revoke(data: {
		jti: string;
		userId: string;
		expiresAt: Date;
	}): Promise<void> {
		const ttlSeconds = Math.ceil(
			(data.expiresAt.getTime() - Date.now()) / 1000,
		);

		// Token já expirado não precisa de revogação — a assinatura sozinha já o
		// recusa. Além disso o Redis rejeita `EX` menor ou igual a zero, então
		// gravar aqui seria um erro em vez de um no-op.
		if (ttlSeconds <= 0) {
			return;
		}

		await redisClient.set(keyOf(data.jti), data.userId, 'EX', ttlSeconds);
	},

	/**
	 * Falha do Redis vira 503, **não** "token válido".
	 *
	 * É a escolha de falhar fechado: com o Redis fora do ar não há como saber se
	 * uma sessão foi encerrada, e tratar a dúvida como "não foi" desfaz o logout
	 * justamente durante um incidente. O custo é que uma indisponibilidade do
	 * Redis derruba o tráfego autenticado — o mesmo que já acontece com o MySQL,
	 * que toda requisição autenticada também consulta.
	 *
	 * 503 e não 401 porque a sessão do usuário não tem nada de errado; quem está
	 * indisponível somos nós. Um 401 mandaria o cliente apagar credencial boa e
	 * refazer login à toa.
	 */
	async isRevoked(jti: string): Promise<boolean> {
		try {
			return (await redisClient.exists(keyOf(jti))) === 1;
		} catch (error) {
			throw ServiceUnavailable('Não foi possível validar a sessão.', error);
		}
	},
};
