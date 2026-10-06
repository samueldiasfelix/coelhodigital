# security

Primitivos de segurança compartilhados: geração de segredos e hashing de
tokens. Regras que não são óbvias pelo código:

## `hashToken` / `verifyToken` usam HMAC, não hash simples

`hashToken` é **HMAC-SHA256 com `TOKEN_SECRET`**, de propósito. O caso de uso
é hashear segredos de baixa entropia — o OTP de login tem só 6 dígitos, ou
seja, 1 milhão de combinações.

Com `createHash` puro, quem vazasse o banco pré-computaria os 10⁶ hashes
possíveis e reverteria cada `token_hash` para o código em segundos. O
`TOKEN_SECRET` não está no dump, então sem ele o ataque não sai do papel.

**Não troque por `createHash` "para simplificar".** Para tokens longos e
aleatórios (`generateSecureToken`, 32 bytes) o hash simples bastaria; para os
curtos, não — e a mesma função atende os dois, então ela usa o critério mais
forte.

`verifyToken` compara em tempo constante (`timingSafeEqual`) e checa o tamanho
antes, senão um hash corrompido no banco viraria exceção em vez de falhar a
verificação.

## Geração é sempre CSPRNG

`generateNumericCode` e `generateSecureToken` usam `randomInt`/`randomBytes` do
`node:crypto`. `Math.random()` é previsível a partir de algumas saídas e não
pode gerar nada que proteja login.

## Formato de armazenamento

`hashToken` devolve `Buffer` (32 bytes) — ideal para `BINARY(32)`. Em coluna de
texto, guarde `.toString('hex')` (64 chars) e releia com `Buffer.from(hex,
'hex')` antes de `verifyToken`.
