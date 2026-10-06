# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

O código, os comentários e as mensagens de erro deste projeto são em português. Mantenha esse padrão ao escrever código novo.

## Comandos

```bash
npm run dev          # tsx --watch, carrega .env
npm run build        # tsc -p tsconfig.app.json → dist/
npm start            # node dist/server.js
npx tsc --noEmit     # type-check do projeto inteiro (src + scripts + drizzle.config)

npm run lint         # biome check
npm run lint:fix     # biome check --write
npm run format       # biome format --write

npm run db:generate  # drizzle-kit generate
npm run db:push      # drizzle-kit push
npm run db:seed      # src/infra/database/seed.ts
npm run db:refresh   # generate + push --force + seed
```

Não há framework de teste configurado. Verificação = `npx tsc --noEmit` + `npm run lint`.

**`npm start` não funciona hoje.** O `tsc` emite os imports relativos como estão no fonte (`from './app'`), sem extensão, e o ESM do Node exige `.js` — são ~92 ocorrências em `src/`. O build compila, mas o `dist/` morre com `ERR_MODULE_NOT_FOUND`. Só os imports com o alias `#/` funcionam em runtime, porque o `imports` do `package.json` já resolve para `.js`. Decisão consciente de deixar assim por enquanto: **não "conserte" imports isolados** — ou se adiciona `.js` em todos de uma vez, ou não se mexe. `npm run dev` (tsx) não é afetado.

## Scaffolding — use o CLI, não escreva os arquivos à mão

```bash
npm run gen schema <nome>              # cria src/infra/database/schemas/<nome>.ts e regrava o barrel
npm run gen module <nome>              # cria a pasta completa em src/modules/ (aceita auth/login)
npm run gen use-case <module> <nome>   # cria um use-case e regrava o barrel do módulo
npm run gen index [schema|module]      # regenera os barrels
```

`src/infra/database/schemas/index.ts` e os `use-cases/index.ts` são **gerados**. Nunca edite à mão — rode `npm run gen index`.

Detalhes em `scripts/README.md` (atenção: esse README ainda descreve `services/`, nomenclatura que o `src/` já abandonou — veja abaixo).

## Arquitetura

Fastify 5 + `fastify-type-provider-zod` + Drizzle (MySQL/mysql2) + `@fastify/autoload`.

**`src/app.ts`** monta a app e não escuta porta; **`src/server.ts`** é o único ponto que abre socket. O `app.ts` faz dois autoloads:

- `src/infra/plugins/` — todos os arquivos, cada um um plugin Fastify.
- `src/modules/` — apenas `*.routes.{ts,js}`. **O filtro casa `.ts` e `.js` de propósito**: filtrar só `.ts` deixa o build em `dist/` sem nenhuma rota registrada.

**O prefixo da URL vem do caminho da pasta** (`dirNameRoutePrefix` do autoload). `src/modules/auth/session/session.routes.ts` → `/auth/session`. Rotas dentro do arquivo usam caminhos relativos (`app.get('/')`). Mover uma pasta muda a URL pública.

### Camadas

```
modules/ → shared/ → core/ → config/
```

Sempre para a direita. `core/` e `shared/` não importam de `modules/`. Um módulo não importa arquivo interno de outro — a exceção real hoje é `auth/session`, cujo `session.repository` e `create-session.use-case` são consumidos pelas outras estratégias de auth (login OTP, Google), por design: existe um só ponto que resolve o usuário e um só que assina o JWT.

- **`config/`** — apenas **valores**: `env.ts` (Zod, `process.exit(1)` se inválido) e um arquivo de opções por plugin. Importar qualquer arquivo daqui não pode ter efeito colateral. **Todo plugin que tenha opções importa as suas de `config/`** — o arquivo em `plugins/` fica só com o `register`. A exceção é quando a opção precisa de `core/` (o `errorResponseBuilder` do rate limit constrói um `AppError`): aí o valor fica em `config/` e o comportamento no plugin, porque `config/` é a ponta da cadeia e não importa de ninguém.
- **`infra/`** — infraestrutura genérica e **coisas instanciadas**: `database/client.ts` (pool mysql2 + Drizzle), `providers/redis/client.ts` (cliente Redis e store do rate limit), `database/schemas/`, `providers/` (clients de Resend/Cloudinary, privados ao módulo, expostos por wrappers que traduzem falha externa em `BadGateway`) e `plugins/`.

O critério entre as duas: se importar o arquivo abre conexão ou instancia um SDK, é `core/`, não `config/`. `config/` também não pode importar de `core/` — isso inverte a direção das camadas.
- **`shared/`** — código da aplicação usado por vários módulos: `schemas/` (paginação, resposta de erro, `messageResponseSchema`), `policies/`, `utils/`.
- **`modules/`** — um domínio por pasta, fatia vertical.

### Anatomia de um módulo

```
modules/auth/session/
├── session.routes.ts       URLs, schemas OpenAPI, hooks (onRequest: [app.authenticate])
├── session.controller.ts   request → use-case → reply. Sem try/catch, sem query
├── session.repository.ts   único lugar que toca o Drizzle
├── session.schema.ts       schemas Zod de entrada/saída
├── session.types.ts        tipos inferidos dos schemas
├── session.errors.ts       classes estendendo AppError
├── session.utils.ts        constantes de domínio (TTL, limites) e helpers puros
├── use-cases/              regra de negócio, um arquivo por operação + index.ts barrel
├── mappers/                entidade → DTO
└── emails/                 templates puros; quem despacha é o use-case, via `resend.send`
```

**Nomenclatura: `use-cases/` com sufixo `*.use-case.ts`** — não `services/`. Os arquivos `scripts/lib/module-*` e a skill `fastify-modular-scaffold` ainda falam em `services/`; a fonte da verdade é o que está em `src/modules/`.

Não há injeção de dependência nem `*.module.ts`. Repositories e use-cases são objetos/funções exportados diretamente, importando `db` de `#/config/database`. Rotas são registradas por autoload, não por composição manual. Siga esse padrão ao criar módulos — não introduza factories/DI num módulo isolado.

### Erros

`AppError` (`core/errors/app.error.ts`) carrega `statusCode`, `code` em `SCREAMING_SNAKE` e `details` (**só para log, nunca vai ao cliente**). Duas formas de lançar:

- Factories genéricas de `core/errors/http.error.ts`: `NotFound('...')`, `Unauthorized('...')`, `BadGateway('...')`.
- Classes de domínio em `<modulo>.errors.ts`, quando o erro tem identidade própria (`InvalidSessionError`, `EmailAlreadyVerifiedError`).

`plugins/error-handler.ts` converte `AppError` e `ZodError` em resposta; qualquer outra coisa vira 500 logado. Nenhum use-case deve tocar em `reply` para erro.

**O envelope de erro é `{ code, message, errors? }`** (`core/errors/schema.error.ts`, `errorResponseSchema`) — o mesmo shape em todos os caminhos do handler, montado num único helper `fail()`. O `code` é o campo estável em que o **cliente ramifica a lógica**; a `message` é texto para humano e pode mudar sem aviso; `errors` (lista `{ path, message }`) só aparece na validação Zod, para o formulário mapear o erro ao input. O `statusCode` fica **fora do corpo de propósito**: já está na linha de status HTTP, e duplicá-lo criaria duas fontes de verdade. `details` continua sem sair ao cliente.

`errorResponseSchema` é reexportado por cada `<modulo>.schema.ts` e usado como schema de resposta dos status de erro nas rotas — a rota importa só do próprio `.schema.ts`, nunca de `core/`/`shared/` direto, e a doc Scalar em `/docs` sai daí.

### Alias `#/`

Resolvido em dois lugares diferentes, de propósito:

- `tsconfig.json` → `#/*: ./src/*` (editor, `tsc`, `tsx` em dev)
- `package.json` `imports` → `#/*: ./dist/*.js` (Node em produção)

Por isso o build funciona sem passo de reescrita de path. Ao criar imports novos, use `#/` para cruzar camadas e caminho relativo dentro do próprio módulo.

### Segurança e autenticação

Auth é passwordless: OTP de 6 dígitos por e-mail (`auth/login`) ou Google OAuth (`auth/oauth/google`), ambos desembocando em `createSession`, que assina o JWT e grava o cookie `token` (httpOnly, signed, 7d — o TTL do JWT e o do cookie são espelhados de propósito).

Tokens nunca são guardados em claro: `core/security/hash-token.ts` usa **HMAC-SHA256 com `TOKEN_SECRET`**, não hash puro — um OTP de 6 dígitos é enumerável se o banco vazar. Comparação em tempo constante via `verifyToken`.

O JWT é stateless e vale 7 dias, então desativar um usuário no banco não invalida o token em circulação. Por isso `getCurrentSession` revalida `isActiveUser` a cada requisição — não remova essa checagem.

**Revogação:** todo JWT carrega um `jti`, e o logout grava esse `jti` no Redis com TTL igual ao tempo que faltava para o token expirar. O `authenticate` consulta essa denylist a cada requisição autenticada — é o que faz o logout ter efeito sobre uma cópia do token levada antes dele. O Redis expira as chaves sozinho, então não há rotina de limpeza para manter.

O acesso vive em `shared/auth/token-denylist.ts`, e não no módulo `session`, porque `plugins/jwt.ts` também precisa dele e `plugins/` não pode importar de `modules/`.

Falha do Redis na leitura vira **503, não "token válido"** — falhar aberto desfaria o logout justamente durante um incidente. Isso torna o Redis dependência do tráfego autenticado, como o MySQL já era. O `login_history` continua no MySQL: é trilha de auditoria permanente, não estado de sessão.

**OAuth com intenção no `state`:** o `@fastify/oauth2` só admite um par `startRedirectPath`/`callbackUri` por namespace, então entrar e vincular conta chegam pelo mesmo `/auth/oauth/google/callback`. O `state` carrega `<intenção>.<nonce>` (`shared/auth/oauth-state.ts`): o nonce é a proteção clássica contra account-linking forjado, a intenção diz ao callback qual caminho seguir. O cliente inicia o vínculo em `/auth/oauth/google/redirect?intent=connect`. O `onRequest` da rota só exige sessão quando a intenção é `connect`. A troca do `code` acontece **uma vez, no controller** — o `code` é de uso único, então os use-cases recebem o perfil pronto, nunca o `request`.

**CSRF:** as rotas autenticadas que mudam estado usam `onRequest: [app.csrfProtection, app.authenticate]`. Os endpoints públicos de login ficam de fora: CSRF explora credencial ambiente, e ali ainda não há sessão.

São dois cookies, emitidos automaticamente por um hook em qualquer requisição que ainda não os tenha: `_csrf` guarda o **segredo** (httpOnly, assinado) e `XSRF-TOKEN` guarda o **token** (legível por JS). O cliente lê `XSRF-TOKEN` e devolve em `x-csrf-token` ou `x-xsrf-token` — `axios` e Angular fazem isso sozinhos. `GET /csrf-token` existe para forçar rotação, mas não é obrigatório. Ele fica **fora** do prefixo `/auth` de propósito: aquele namespace é derivado pelo autoload de `modules/auth/`, e uma rota servida de `plugins/` não pode se anunciar como se morasse lá.

Expor o token não enfraquece nada: ele só vale acompanhado do segredo httpOnly. Um `XSRF-TOKEN` plantado por terceiro, ou copiado de outra sessão, é recusado — verificado em teste.

Rotas protegidas usam `onRequest: [app.authenticate]` (decorator declarado em `plugins/jwt.ts` e tipado em `core/types/fastify.d.ts`). **Todo decorator novo precisa entrar em `core/types/fastify.d.ts`.**

O nome do cookie é `AUTH_COOKIE_NAME`, em `config/cookie.ts`. Fica ali porque é o único ponto que os dois lados alcançam sem furar as camadas: quem escreve são os use-cases de `session`, quem lê é o `@fastify/jwt` via `config/jwt.ts`. Os atributos do cookie (`authCookieOptions`) são outra coisa — vivem em `modules/auth/session/session.utils.ts`, porque são regra de domínio.

O `callbackUri` do OAuth sai de `env.API_URL` (URL pública da API), não de `HOST`/`PORT`, que são endereço de bind. Precisa bater exatamente com o `redirect_uri` cadastrado no console do provedor.

### Plugins desativados

`shared/providers/payment/efipay.provider.ts` está inteiramente comentado. Não é código morto a limpar — é funcionalidade pendente de ativação. Confirme antes de remover ou reativar.

Todos os plugins de `src/infra/plugins/` estão ativos. O `database.ts` valida a conexão na subida (um ping no pool), decora `app.db` e fecha o pool no `onClose` — mas **os repositories não usam `app.db`**: importam `db` de `#//database/client` direto, como sempre. Não há injeção de dependência, e um acessor global no meio só trocaria um import explícito por um erro de runtime.

## Convenções de código

- Biome: **tab** para indentação, **aspas simples**, organize-imports ligado.
- TypeScript estrito com `noUncheckedIndexedAccess`, `noUnusedLocals/Parameters`, `verbatimModuleSyntax` (use `import type` para tipos), `noPropertyAccessFromIndexSignature`.
- Rotas tipam `app: FastifyZodInstance` (`core/types/app.ts`), não `FastifyInstance` — sem isso o type provider Zod não infere.
- Toda rota declara `operationId`, `tags`, `summary`, `description` e schemas de resposta por status; a documentação Scalar em `/docs` sai daí.
- IDs são UUIDv7 (`uuidv7`) gerados na aplicação — o MySQL não tem `RETURNING`, então o repository precisa conhecer o id antes do insert.
- Colunas comuns vêm dos helpers de `infra/database/schemas/utils/columns.ts`: `uuid()`, `timestamps()`, `timestamps({ softDelete: true })`.
- **Nunca faça aritmética de tempo em JavaScript sobre coluna preenchida pelo banco** (`defaultNow()`, ou seja `created_at`/`updated_at`). O MySQL grava na hora local do servidor e o driver devolve o valor como se fosse UTC — numa máquina em UTC-3 a linha volta 3 horas no passado. Compare no SQL, contra `NOW()`, como em `loginRepository.hasRecentToken`. Colunas escritas pela aplicação (`expires_at`) não têm o problema: gravação e comparação usam a mesma referência.
- **Ordem dos plugins importa, e quem a declara é o `fp()`.** Todo plugin passa `{ name }` — e `{ dependencies }` quando precisa que outro carregue antes. O autoload lê essa metadata e registra as dependências primeiro, em vez de seguir a ordem alfabética dos arquivos (era o que o antigo prefixo `@` forçava; ele foi removido). Isso importa porque duas coisas se resolvem no momento em que a **rota é registrada**, não no momento da requisição: os hooks globais que valem para ela e o error handler que ela vai usar. Rota registrada antes do plugin correspondente fica de fora para sempre — silenciosamente. Por isso `swagger`, único que registra rotas próprias, depende de `cookie`, `cors`, `csrf`, `error-handler`, `helmet` e `rate-limit`. **Plugin novo que registre rota tem de repetir essa lista; plugin novo com hook global entra nela.** Os demais vínculos são de inicialização: `jwt`, `csrf` e `oauth` dependem de `cookie` porque os plugins de terceiros por trás deles exigem o `@fastify/cookie` já registrado, e `rate-limit` depende de `redis` porque o store do contador é o `app.redis`.
- **Todo plugin que decora, adiciona hook global ou chama `setErrorHandler` precisa de `fp()`.** Sem ele o autoload encapsula o plugin e o efeito morre no escopo interno — silenciosamente. Foi o que manteve o `error-handler` inativo por todo esse tempo.
- O `error-handler` repassa o status de erros de plugin que trazem `statusCode` 4xx (429 do rate limit, 403 do CSRF, 413 do multipart). Sem esse ramo tudo virava 500.
- Comentários explicam **por que**, não o que. O código existente é denso em justificativas de decisão — mantenha esse padrão em vez de comentar o óbvio.
