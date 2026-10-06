import type { User } from '#//database/schemas';

/**
 * Conta utilizável: a linha existe e não está desativada (`deleted_at`).
 *
 * Extraído dos seis pontos que repetiam `!user || user.deletedAt`. Vive em
 * `shared/` — e não em `session/policies/` — porque quatro módulos distintos o
 * usam; deixá-lo dentro de um módulo obrigaria os outros três a importar
 * arquivo interno alheio.
 *
 * Cada chamador continua lançando o **seu** erro: as mensagens já divergiam
 * antes da extração (`Sessão inválida.` vs. `Esta conta está desativada.` vs.
 * `Link inválido ou expirado.`) e unificá-las mudaria resposta de API.
 */
export function isActiveUser(user: User | undefined): user is User {
	return Boolean(user && !user.deletedAt);
}
