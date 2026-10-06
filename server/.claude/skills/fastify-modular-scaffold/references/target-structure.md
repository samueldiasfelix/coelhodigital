# Estrutura-alvo

Destino da migração. Nem toda pasta precisa existir — crie apenas as que têm código real do projeto para receber.

```
src/
├── app.ts                    monta a app, não escuta porta
├── server.ts                 único ponto que abre socket
├── config/
│   └── env.ts                validação das variáveis de ambiente
├── core/                     infraestrutura genérica
│   ├── errors/
│   │   ├── app-error.ts
│   │   ├── http-errors.ts
│   │   └── error-handler.ts
│   ├── database/
│   │   └── client.ts
│   ├── logger/
│   └── types/
│       ├── fastify.d.ts      declaração dos decorators
│       └── common.ts
├── plugins/                  capacidades do Fastify
│   ├── index.ts
│   ├── database.ts
│   ├── cors.ts
│   ├── jwt.ts
│   └── swagger.ts
├── shared/                   reusado entre módulos
│   ├── middlewares/
│   ├── utils/
│   └── schemas/
└── modules/                  domínios
    ├── index.ts
    └── <dominio>/
```

## Onde cada coisa do projeto atual vai

| Código atual | Destino |
|---|---|
| `process.env.X` espalhado | `config/env.ts` |
| Instância do ORM | `core/database/client.ts` + `plugins/database.ts` |
| Classe de erro / formato de erro | `core/errors/` |
| Config de logger | `core/logger/` |
| `app.register(cors/jwt/swagger)` | `plugins/<nome>.ts` |
| Middleware de auth | `shared/middlewares/` |
| Helper de hash, data, paginação | `shared/utils/` |
| Schema reusado (paginação, erro) | `shared/schemas/` |
| Rotas, handlers, regra de negócio, queries | `modules/<dominio>/` |
| Tabela / model do ORM | `core/database/schema/` (Drizzle) ou `prisma/schema.prisma` |

**`core/` vs `shared/`**: `core/` é infraestrutura que independe do seu negócio (conexão, log, classe base de erro). `shared/` é código da sua aplicação usado por vários módulos (auth, paginação da sua API). Na dúvida, `shared/`.

## Anatomia do módulo

```
modules/<dominio>/
├── <dominio>.module.ts
├── <dominio>.routes.ts
├── <dominio>.controller.ts
├── <dominio>.repository.ts
├── <dominio>.schema.ts
├── <dominio>.types.ts
├── <dominio>.errors.ts
├── services/
├── policies/
└── mappers/
```

| Arquivo | Recebe | Não pode ter |
|---|---|---|
| `*.module.ts` | Instanciação do repository, injeção nos services, `decorate`, `register` das rotas | Regra de negócio |
| `*.routes.ts` | URLs, métodos, schemas, hooks de auth | Lógica |
| `*.controller.ts` | Leitura de `request`, chamada ao service, `reply` | Regra, query, `try/catch` |
| `*.repository.ts` | Todas as queries do domínio | Regra de negócio, HTTP |
| `*.schema.ts` | Validação de entrada e saída | Lógica |
| `*.types.ts` | Tipos inferidos do schema | Tipos escritos à mão |
| `*.errors.ts` | Erros de domínio estendendo `AppError` | `reply` |
| `services/` | Regra de negócio | `fastify`, `reply`, ORM direto |
| `policies/` | Predicados booleanos puros | `async`, I/O |
| `mappers/` | Conversão entidade ⇄ DTO | `async`, I/O, regra |

## Criar condicionalmente

| Pasta | Só crie se |
|---|---|
| `services/` | Há 5+ operações; senão `<dominio>.service.ts` único |
| `policies/` | Há predicado booleano reusado em 2+ lugares |
| `mappers/` | Há conversão repetida em 3+ lugares |
| `*.errors.ts` | O domínio tem erro específico; senão use `core/errors/http-errors.ts` |
| `*.repository.ts` | Há query; módulo sem banco não precisa |

Pasta vazia é ruído. Não crie "para o futuro".

## Fluxo

```
routes → controller → services/ → repository → banco
                          ↓
                 mappers · policies · errors
```

## Dependências

```
modules/ → shared/ → core/ → config/
```

Sempre para a direita. `core/` não importa `modules/`. Um módulo não importa arquivo interno de outro — só `modules/<outro>/services`.

Para travar isso no lint:

```json
"import/no-restricted-paths": ["error", {
  "zones": [
    { "target": "./src/core", "from": "./src/modules" },
    { "target": "./src/shared", "from": "./src/modules" }
  ]
}]
```

## Nomenclatura

| Item | Padrão |
|---|---|
| Pasta do módulo | plural, kebab-case (`order-items/`) |
| Arquivo de service | `verbo-substantivo.service.ts` |
| Factory de service | `xService(deps)` |
| Fachada | `makeXServices(deps)` |
| Decorator | `xServices` (`app.productsServices`) |
| Repository | `makeXRepository(db)` |
| Erro | `SubstantivoProblemaError` |
| Código do erro | `SCREAMING_SNAKE` |
| Mapper | `toXOutput`, `toXInsert`, `toXUpdate` |

Se o projeto já tem uma convenção diferente e consistente, **mantenha a dele**. Renomear tudo aumenta o diff sem benefício.

## Padrão de injeção

```typescript
// service — declara o que precisa
interface Deps {
  productsRepository: ProductsRepository
}

export function createProductService({ productsRepository }: Deps) {
  return async (input: CreateProductInput): Promise<ProductOutput> => {
    // ...
  }
}

// module — único lugar que resolve
export async function productsModule(app: FastifyInstance) {
  const productsRepository = makeProductsRepository(app.db)
  const services = makeProductsServices({ productsRepository })
  app.decorate('productsServices', services)
  await app.register(productsRoutes)
}
```

Todo decorator novo precisa ser declarado em `core/types/fastify.d.ts`:

```typescript
declare module 'fastify' {
  interface FastifyInstance {
    db: Database
    productsServices: ProductsServices
  }
}
```

## Checklist pós-migração

- [ ] `npx tsc --noEmit` passa
- [ ] Nenhum service importa `fastify`
- [ ] Nenhum controller tem `try/catch` ou query
- [ ] Nenhum service acessa o ORM direto
- [ ] Todo decorator está em `fastify.d.ts`
- [ ] Todo módulo está em `modules/index.ts`
- [ ] Nenhuma pasta vazia
- [ ] URLs finais idênticas às de antes
- [ ] Formato do JSON de erro preservado (ou mudança comunicada)
- [ ] Nenhuma regra de negócio alterada