/**
 * Contrato de hash de senha.
 *
 * Existe separado do algoritmo porque trocar de algoritmo é questão de tempo:
 * os parâmetros de custo do argon2 envelhecem junto com o hardware. O `verify`
 * recebe o hash inteiro — que carrega algoritmo e parâmetros no próprio texto —
 * então uma migração pode conviver com hashes antigos.
 *
 * A autenticação do projeto é passwordless (OTP por e-mail e Google OAuth);
 * este contrato serve a senha de área administrativa ou a algum fluxo futuro.
 */
export interface HashPasswordProvider {
	/** Gera o hash da senha em texto plano. */
	hash(password: string): Promise<string>;

	/**
	 * Confere a senha contra o hash armazenado.
	 *
	 * @returns `true` se conferir. **Não lança** quando a senha está errada —
	 * senha inválida é resultado esperado, não falha de execução.
	 */
	verify(password: string, hash: string): Promise<boolean>;
}
