---
name: fastify-modular-scaffold
description: Reorganiza um projeto Node.js/Fastify existente para arquitetura modular por fatia vertical (módulo por domínio, services em subpasta, repository, mappers, errors de domínio), preservando a lógica de negócio já escrita. Use SEMPRE que o usuário pedir para organizar, reorganizar, estruturar, refatorar ou "arrumar" um projeto Fastify/Node existente; quando quiser mover um arquivo para o lugar certo; quando um service/controller/rota ficou grande demais; quando perguntar "onde colocar" algo em uma API Node; ou quando mencionar migrar código atual para arquitetura modular, mesmo sem citar "módulo". Não gere código novo de domínio — apenas mova, divida e adapte o que já existe.
---

# Fastify Modular Scaffold

Migra código Fastify existente para arquitetura modular. **O código do usuário é a fonte da verdade.** Sua função é mover, dividir e renomear — não reescrever regra de negócio.

## Princípio central

Nunca invente lógica. Se um arquivo tem uma validação estranha, um `if` sem explicação ou uma query esquisita, ela vai junto na migração. Anote como pergunta ao final; não corrija por conta própria.

Só três tipos de mudança são permitidos sem perguntar:
1. Mover código de um arquivo para outro
2. Dividir um arquivo em vários
3. Ajustar imports e assinaturas para a nova organização funcionar

Qualquer coisa além disso (mudar comportamento, adicionar validação, trocar biblioteca) precisa de confirmação explícita.

## Passo 1 — Ler antes de mover

Não proponha estrutura sem ver o código. Se não tiver acesso ao filesystem, peça os arquivos.

```bash
find . -type f -name '*.ts' -not -path './node_modules/*' | head -100
cat package.json
```

Levante:

| O quê | Por quê |
|---|---|
| ORM (Prisma / Drizzle / TypeORM / Knex / SQL puro) | Define a forma do repository |
| Validação (Zod / TypeBox / JSON Schema / nenhuma) | Define `*.schema.ts` e o type provider |
| Estilo de rota (`fastify.get` solto, plugin, controller separado) | Define o quanto precisa quebrar |
| Como o erro vira HTTP hoje (`reply.status` no service? `try/catch`?) | Define se cabe `errors/` + handler global |
| Autenticação | Vira `shared/middlewares/` |
| Domínios existentes | Vira uma pasta em `modules/` cada |

## Passo 2 — Mapear antes de escrever

Antes de tocar em qualquer arquivo, apresente o plano: tabela de origem → destino, e o que ficará em cada arquivo novo. Espere o "ok".

```
src/routes/products.ts  →  modules/products/products.routes.ts     (só as rotas)
                        →  modules/products/products.controller.ts (handlers)
                        →  modules/products/services/*.service.ts  (regra de negócio)
                        →  modules/products/products.repository.ts (queries)
```

Se o projeto tem mais de 3 domínios, migre **um módulo por vez** e valide antes de seguir. Migração big-bang quebra tudo de uma vez e ninguém sabe onde.

## Passo 3 — Executar

Leia `references/refactor-playbook.md` — tem o passo a passo por tipo de código encontrado.

Leia `references/target-structure.md` para a árvore final e o papel de cada arquivo.

Ordem que minimiza quebra:
1. `config/env.ts`, `core/errors/`, `core/types/fastify.d.ts` (nada depende deles ainda)
2. `plugins/` — mover registros que hoje estão no arquivo principal
3. `shared/` — auth e utils já existentes
4. Um módulo por vez
5. `app.ts` / `server.ts` por último

Depois de cada módulo: `npx tsc --noEmit`.

## Passo 4 — Entregar

- Liste o que moveu para onde
- Liste o que **não** moveu e por quê
- Liste as dúvidas encontradas (código que parecia errado, morto ou duplicado) — sem ter alterado nada delas
- Nunca apague arquivo antigo sem confirmar; renomeie para `.old` ou avise

## Estrutura-alvo de um módulo

```
modules/<dominio>/
├── <dominio>.module.ts       composição e registro
├── <dominio>.routes.ts       URLs, schemas, hooks
├── <dominio>.controller.ts   request → service → reply
├── <dominio>.repository.ts   acesso a dados
├── <dominio>.schema.ts       validação de entrada/saída
├── <dominio>.types.ts        tipos inferidos do schema
├── <dominio>.errors.ts       erros de domínio
├── services/                 regra de negócio, um arquivo por operação
├── policies/                 (só se já existir predicado reusado)
└── mappers/                  (só se já existir conversão entidade→DTO)
```

**Não crie pasta vazia.** `policies/` e `mappers/` só nascem se houver código real para colocar dentro. `services/` só se houver mais de 4 operações; caso contrário mantenha `<dominio>.service.ts` único.

## Regras da arquitetura

1. Fluxo `routes → controller → services → repository → banco`
2. Dependência `modules/ → shared/ → core/ → config/`, nunca o inverso
3. Cross-module importa só `modules/<outro>/services`
4. Service não conhece HTTP — sem `reply`, sem status code
5. Controller tem 3–5 linhas, sem `try/catch`
6. Repository é a única camada que toca o ORM
7. Dependências injetadas via `interface Deps`, resolvidas só no `*.module.ts`

## Migração parcial é válida

Se o usuário quer só uma parte, faça só ela. Cenários comuns e o que fazer, em `references/refactor-playbook.md`:

- Service gigante → dividir em `services/`
- Regra de negócio dentro do controller → extrair para service
- Query espalhada pelo service → extrair para repository
- `reply.status(404)` dentro do service → criar `errors/` + handler global
- Rotas soltas num arquivo só → separar em módulos