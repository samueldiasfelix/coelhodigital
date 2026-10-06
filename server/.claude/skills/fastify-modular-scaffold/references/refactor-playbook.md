# Playbook de refatoração

Cada seção é um cenário. Os exemplos usam `products` como placeholder — no projeto real, use os nomes que já existem lá.

## Índice

- [Playbook de refatoração](#playbook-de-refatoração)
  - [Índice](#índice)
  - [A. Rotas soltas em um arquivo](#a-rotas-soltas-em-um-arquivo)
  - [B. Regra de negócio no controller](#b-regra-de-negócio-no-controller)
  - [C. Query dentro do service](#c-query-dentro-do-service)
  - [D. Erro HTTP dentro do service](#d-erro-http-dentro-do-service)
  - [E. Service gigante](#e-service-gigante)
  - [F. Conversão de dados espalhada](#f-conversão-de-dados-espalhada)
  - [G. Import direto do client do banco](#g-import-direto-do-client-do-banco)
  - [H. Tudo registrado no arquivo principal](#h-tudo-registrado-no-arquivo-principal)
  - [I. Validação inline](#i-validação-inline)
  - [J. Módulo que chama outro módulo](#j-módulo-que-chama-outro-módulo)
  - [Ordem recomendada](#ordem-recomendada)
  - [O que não fazer](#o-que-não-fazer)

---

## A. Rotas soltas em um arquivo

**Sintoma**: `src/routes.ts` ou `src/routes/products.ts` com handler inline.

```typescript
// antes
fastify.get('/products/:id', async (req, reply) => {
  const product = await prisma.product.findUnique({ where: { id: req.params.id } })
  if (!product) return reply.status(404).send({ error: 'not found' })
  return reply.send(product)
})
```

**Depois**: mesmo comportamento, três arquivos.

```typescript
// products.repository.ts — a query, sem mudança de semântica
async findById(id: string) {
  return prisma.product.findUnique({ where: { id } })
}

// services/get-product.service.ts — o if, virando erro de domínio
return async (id: string) => {
  const product = await productsRepository.findById(id)
  if (!product) throw new ProductNotFoundError(id)
  return product
}

// products.controller.ts — o que sobrou de HTTP
export async function getProductHandler(request, reply) {
  const product = await request.server.productsServices.get(request.params.id)
  return reply.send(product)
}

// products.routes.ts — a URL
r.get('/:id', { schema: { params: idParamSchema } }, getProductHandler)
```

O prefixo `/products` sai da URL e vai para o `register` em `modules/index.ts`. Confira se isso não muda nenhuma rota — prefixo duplicado é o erro mais comum nessa migração.

---

## B. Regra de negócio no controller

**Sintoma**: `if`, cálculo ou consulta ao banco dentro do handler.

Mova o miolo para um service. O controller fica com: ler `request`, chamar, devolver `reply`.

```typescript
// antes — controller decide
export async function createOrderHandler(req, reply) {
  const items = await prisma.product.findMany({ where: { id: { in: req.body.itemIds } } })
  const total = items.reduce((a, i) => a + i.price, 0)
  if (total > 10000) return reply.status(422).send({ error: 'limite excedido' })
  const order = await prisma.order.create({ data: { total } })
  return reply.status(201).send(order)
}
```

```typescript
// depois — service decide, controller transporta
export function createOrderService({ ordersRepository, productsRepository }: Deps) {
  return async (input: CreateOrderInput) => {
    const items = await productsRepository.findManyByIds(input.itemIds)
    const total = items.reduce((a, i) => a + i.price, 0)
    if (total > 10000) throw new OrderLimitExceededError(total)
    return ordersRepository.create({ total })
  }
}

export async function createOrderHandler(request, reply) {
  const order = await request.server.ordersServices.create(request.body)
  return reply.status(201).send(order)
}
```

O `10000` mágico continua `10000`. Não transforme em constante configurável sem perguntar — isso é mudança de comportamento potencial.

---

## C. Query dentro do service

**Sintoma**: `prisma.` ou `db.select()` dentro de arquivo de service.

Extraia cada query para um método de repository, com nome descrevendo a intenção:

```typescript
// service, antes
const user = await prisma.user.findFirst({
  where: { email, deletedAt: null, emailVerifiedAt: { not: null } }
})
```

```typescript
// repository
async findVerifiedByEmail(email: string) {
  return prisma.user.findFirst({
    where: { email, deletedAt: null, emailVerifiedAt: { not: null } }
  })
}

// service
const user = await usersRepository.findVerifiedByEmail(email)
```

O `where` migra **inteiro**. Se tem um filtro que parece redundante, ele vai junto — vira pergunta no relatório, não uma remoção silenciosa.

---

## D. Erro HTTP dentro do service

**Sintoma**: service recebe `reply` como parâmetro, ou lança `{ statusCode: 404 }`.

**1.** Crie `core/errors/app-error.ts`:

```typescript
export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string,
    public readonly details?: unknown,
  ) {
    super(message)
    this.name = this.constructor.name
  }
}
```

**2.** Para cada `reply.status(N).send({...})` encontrado no service, crie um erro em `<dominio>.errors.ts` com o **mesmo status e a mesma mensagem**:

```typescript
// era: reply.status(409).send({ error: 'email já cadastrado' })
export class EmailAlreadyExistsError extends AppError {
  constructor(email: string) {
    super('email já cadastrado', 409, 'EMAIL_ALREADY_EXISTS', { email })
  }
}
```

**3.** Registre o handler global em `app.ts`. Se o formato de resposta de erro mudar (`{ error: string }` → `{ code, message }`), **avise** — é breaking change para o front. Ofereça manter o formato antigo:

```typescript
// preservando o contrato existente
if (error instanceof AppError) {
  return reply.status(error.statusCode).send({ error: error.message })
}
```

**4.** Remova os `try/catch` dos controllers que só re-lançavam.

---

## E. Service gigante

**Sintoma**: `products.service.ts` com 400+ linhas ou 6+ funções exportadas.

Uma função exportada = um arquivo `verbo-substantivo.service.ts`.

```
products.service.ts        →  services/
  createProduct                 ├── create-product.service.ts
  getProduct                    ├── get-product.service.ts
  listProducts                  ├── list-products.service.ts
  updateProduct                 ├── update-product.service.ts
  deleteProduct                 ├── delete-product.service.ts
  decreaseStock                 ├── decrease-stock.service.ts
                                └── index.ts
```

Função auxiliar usada por vários: se for pura e booleana → `policies/`. Se for conversão de dados → `mappers/`. Senão → `services/shared/<nome>.ts`.

`services/index.ts` mantém a API pública igual à de antes, para o controller não precisar mudar:

```typescript
export function makeProductsServices(deps: Deps) {
  return {
    create: createProductService(deps),
    get: getProductService(deps),
    // ...
  }
}
export type ProductsServices = ReturnType<typeof makeProductsServices>
```

Menos de 5 funções: **não divida**. Mantenha `<dominio>.service.ts` único.

---

## F. Conversão de dados espalhada

**Sintoma**: o mesmo `delete user.password` ou `price / 100` aparece em 3+ lugares.

Só então crie `mappers/`. Junte as versões e confira se são idênticas — se uma delas expõe um campo a mais, isso é um bug existente. Reporte, não resolva sozinho.

```typescript
// mappers/user.mapper.ts
export function toUserOutput(row: UserRow): UserOutput {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: row.createdAt.toISOString(),
  }
}
```

Regras: função pura, sem `async`, sem I/O, sem `if` de regra de negócio.

Se a conversão aparece uma vez só, deixe onde está. Mapper para um caso é cerimônia.

---

## G. Import direto do client do banco

**Sintoma**: `import { prisma } from '../db'` em vários arquivos.

Passe a instância por parâmetro:

```typescript
// antes
import { prisma } from '@/db'
export async function findById(id: string) { ... }

// depois
export function makeProductsRepository(db: Database) {
  return {
    async findById(id: string) { ... },
  }
}
export type ProductsRepository = ReturnType<typeof makeProductsRepository>
```

E decore no plugin:

```typescript
// plugins/database.ts
import fp from 'fastify-plugin'
export const databasePlugin = fp(async (app) => {
  app.decorate('db', db)
  app.addHook('onClose', async () => { await db.$disconnect?.() })
})
```

`fp()` é obrigatório em plugin que decora — sem ele o decorator fica preso no escopo interno e `app.db` não existe fora.

Declare em `core/types/fastify.d.ts`, senão o TypeScript não enxerga.

---

## H. Tudo registrado no arquivo principal

**Sintoma**: `server.ts` com 100+ linhas de `app.register(...)`.

Separe em três:

```typescript
// app.ts — monta, não escuta
export async function buildApp() {
  const app = Fastify({ logger: true })
  app.setErrorHandler(errorHandler)
  await app.register(registerPlugins)
  await app.register(registerModules, { prefix: '/api/v1' })
  return app
}

// server.ts — único que abre socket
const app = await buildApp()
await app.listen({ port: env.PORT, host: '0.0.0.0' })

// plugins/index.ts — ordem preservada do original
export async function registerPlugins(app: FastifyInstance) {
  await app.register(databasePlugin)
  await app.register(corsPlugin)
  await app.register(jwtPlugin)
}
```

**Preserve a ordem exata** dos registros. Ordem em Fastify importa: um plugin que decora tem que vir antes de quem usa o decorator.

O prefixo `/api/v1` só entra se já existia. Adicionar prefixo é breaking change.

---

## I. Validação inline

**Sintoma**: `if (!body.email) return reply.status(400)`.

Se o projeto já usa Zod ou TypeBox, mova para `<dominio>.schema.ts` e declare na rota. Se não usa nenhuma lib, **pergunte antes de introduzir uma** — é nova dependência.

```typescript
// <dominio>.schema.ts
export const createProductSchema = z.object({
  name: z.string().min(2),
  price: z.number().positive(),
})

// <dominio>.types.ts — derivado, nunca escrito à mão
export type CreateProductInput = z.infer<typeof createProductSchema>

// routes
r.post('/', { schema: { body: createProductSchema } }, createProductHandler)
```

Atenção: schema de validação muda o status de erro (normalmente vira 400 ou 422). Se o front espera outro, ajuste o handler.

---

## J. Módulo que chama outro módulo

**Sintoma**: `import { getProduct } from '../products/products.service'`.

Importe só pela fachada, e injete:

```typescript
// orders/services/create-order.service.ts
interface Deps {
  ordersRepository: OrdersRepository
  productsService: {
    decreaseStock(id: string, qty: number): Promise<ProductOutput>
  }
}
```

Declarar só o método usado, em vez do tipo inteiro, evita ciclo de import e deixa o acoplamento explícito.

Resolva em `modules/index.ts`, com `fp()` em quem é consumido:

```typescript
await app.register(fp(productsModule), { prefix: '/products' })  // expõe
await app.register(ordersModule, { prefix: '/orders' })          // consome
```

Import circular entre módulos é sinal de que a fronteira está errada. Reporte ao usuário em vez de contornar.

---

## Ordem recomendada

1. `config/env.ts` — validação de env
2. `core/errors/` — `AppError` + handler global
3. `core/types/fastify.d.ts` — declaração dos decorators
4. `plugins/` — mover registros do arquivo principal
5. `shared/` — auth e utils existentes
6. `app.ts` / `server.ts` — separar montagem de escuta
7. Um módulo por vez, do menor para o maior
8. `modules/index.ts` — registro final

`npx tsc --noEmit` depois de cada etapa. Commit por etapa, para dar rollback fácil.

---

## O que não fazer

| Não | Por quê |
|---|---|
| Reescrever regra de negócio "melhorada" | Muda comportamento sem o usuário pedir |
| Trocar ORM, validador ou lib durante a migração | Duas mudanças ao mesmo tempo, impossível debugar |
| Remover código que parece morto | Pode ter chamador que você não viu |
| Adicionar validação que não existia | Rejeita request que hoje passa |
| Mudar o formato do JSON de erro sem avisar | Breaking change para o front |
| Adicionar ou mudar prefixo de rota | Quebra todos os clientes |
| Criar `mappers/`, `policies/` ou `services/` vazios | Pasta sem conteúdo é ruído |
| Migrar tudo de uma vez em projeto grande | Nada funciona e ninguém sabe onde quebrou |
| Apagar o arquivo antigo sem confirmar | Sem rollback |