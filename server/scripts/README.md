# scripts/

CLI interno de scaffolding do projeto. Gera schemas Drizzle e módulos Fastify, e mantém os barrels (`index.ts`) sempre sincronizados e ordenados.

## Comandos

| Comando | O que faz |
|---|---|
| `npm run gen schema <nome>` | Cria `src/infra/database/schemas/<nome>.ts` e reescreve o index |
| `npm run gen module <nome>` | Cria a pasta `src/modules/<nome>/` completa |
| `npm run gen use-case <module> <nome>` | Cria um use-case no módulo e reescreve o `use-cases/index.ts` |
| `npm run gen index` | Regenera todos os barrels (schema + use-cases de todos os módulos) |
| `npm run gen index schema` | Regenera apenas o index do database |
| `npm run gen index module` | Regenera o `use-cases/index.ts` de todos os módulos |

`<nome>` no singular, em kebab-case ou snake_case.

O `<module>` aceita caminho aninhado: `auth/login` resolve para `src/modules/auth/login/`.

## Arquivos

```text
scripts/
├── gen.ts              # Router: lê o subcomando e despacha
├── create-schema.ts    # Gera o schema + recompila o index
├── create-module.ts    # Gera a estrutura completa do módulo
├── create-use-case.ts  # Gera um use-case + recompila o barrel
└── lib/                # Peças compartilhadas
    ├── paths.ts             # Caminhos do projeto (schemas, modules)
    ├── utils.ts             # Conversões de caso (kebab, camel, pascal, snake)
    ├── barrel.ts            # Geração genérica de barrels (index.ts)
    ├── schema-index.ts      # Barrel de schema/index.ts
    ├── module-index.ts      # Barrel(s) de use-cases/index.ts
    ├── schema-template.ts   # Template do schema Drizzle (MySQL)
    └── module-templates.ts  # Templates dos arquivos de um módulo
```

## O que é gerado

**`npm run gen schema user`**

```text
src/infra/database/schemas/user.ts     # template do schema
src/infra/database/schemas/index.ts    # regravado, ordenado alfabeticamente
```

**`npm run gen module user`**

```text
src/modules/user/user.routes.ts       # rotas + schemas OpenAPI (autoloadado por *.routes.ts)
src/modules/user/user.controller.ts   # handlers das rotas
src/modules/user/user.repository.ts   # acesso a dados
src/modules/user/user.schema.ts       # schemas Zod (body, params, response)
src/modules/user/user.types.ts        # tipos inferidos dos schemas
src/modules/user/user.errors.ts       # erros de domínio estendendo AppError
src/modules/user/use-cases/           # create, update, delete, show, list
src/modules/user/use-cases/index.ts   # barrel dos use-cases
```

O autoload deriva o prefixo da rota do caminho da pasta: `gen module auth/login` responde em `/auth/login`.

Os stubs compilam sob o `tsconfig` estrito e lançam `Error` em runtime até serem implementados.

## Fluxos comuns

### Criar uma tabela

```bash
npm run gen schema invoice
```

Depois abra `src/infra/database/schemas/invoice.ts` e adicione as colunas. O index já foi atualizado.

### Remover uma tabela

```bash
rm src/infra/database/schemas/invoice.ts
```

Depois regenere o index:

```bash
npm run gen index schema
```

### Criar um domínio

```bash
npm run gen module invoice
```

Depois preencha as rotas e a lógica dos use-cases.

## Regra única

**Não edite os arquivos `index.ts` gerados na mão** — nem `src/infra/database/schemas/index.ts`, nem os `use-cases/index.ts`. Qualquer alteração manual será sobrescrita na próxima execução. Se algum estiver errado ou fora de ordem, rode `npm run gen index`.

## Para agentes de IA

A skill em `.claude/skills/fastify-modular-scaffold/SKILL.md` cobre a arquitetura modular do projeto. Se você alterar os comandos aqui, atualize também o `CLAUDE.md` na raiz, que descreve este CLI.
