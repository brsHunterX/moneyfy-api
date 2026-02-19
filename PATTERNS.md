# Padrões e Convenções do Projeto

Este documento descreve os padrões e convenções utilizados no projeto Moneyfy API.

## Estrutura de Pastas

```
moneyfy-api/
├── src/
│   ├── server.ts          # Servidor principal da aplicação
│   ├── routes/            # Rotas da API (endpoints)
│   ├── services/          # Lógica de negócio
│   ├── schemas/           # Schemas Zod para validação e tipagem
│   ├── plugins/           # Plugins do Fastify (cross-cutting concerns)
│   └── db/                # Banco de dados
│       ├── schema/        # Schemas do Drizzle ORM
│       ├── migrations/    # Migrations do banco de dados
│       └── seed.ts        # Script de seed do banco
├── dist/                  # Código compilado (gerado)
└── test/                  # Testes da aplicação
```

### Descrição das Pastas

- **`src/`**: Contém todo o código fonte TypeScript da aplicação
- **`src/routes/`**: Define os endpoints da API. Cada arquivo exporta um plugin Fastify com rotas relacionadas
  - Arquivos individuais: `root.ts`, `users.ts`, etc.
  - Pastas: Para grupos maiores de rotas (ex: `example/` com múltiplos arquivos)
  - Cada arquivo exporta um `FastifyPluginAsyncZod` como named export
- **`src/plugins/`**: Plugins do Fastify que adicionam funcionalidades globais (autenticação, cache, etc.)
- **`src/services/`**: Contém toda a lógica de negócio da aplicação
  - Organizados por recurso (ex: `auth/`, `user/`)
  - Funções puras que não dependem do Fastify
  - Cada serviço em um arquivo separado com sufixo `.service.ts`
- **`src/lib/`**: Contém funções utilitárias reutilizáveis
  - Funções auxiliares que não contêm lógica de negócio específica
  - Exemplos: `password.ts` (hash/verify), `tokens.ts` (geração de tokens)
  - Podem ser usadas por serviços, rotas e outros utilitários
- **`src/schemas/`**: Contém todos os schemas Zod usados para validação e tipagem
  - Organizados por recurso (ex: `auth/`, `user/`)
  - Usados tanto em rotas (validação) quanto em serviços (tipos)
- **`src/db/`**: Toda a lógica relacionada ao banco de dados
  - **`schema/`**: Definições dos schemas usando Drizzle ORM
  - **`migrations/`**: Migrations do banco de dados
  - **`seed.ts`**: Script para popular o banco com dados iniciais

## Separação de Responsabilidades

O projeto segue uma arquitetura em camadas com separação clara de responsabilidades entre **Rotas**, **Serviços** e **Schemas**.

### Rotas (`src/routes/`)

As rotas são responsáveis **apenas** pela orquestração HTTP:

- **Validação de entrada**: Usam schemas Zod para validar `params`, `query` e `body`
- **Chamada de serviços**: Delegam toda a lógica de negócio para os serviços
- **Tratamento de erros**: Capturam erros dos serviços e retornam respostas HTTP apropriadas
- **Respostas HTTP**: Formatam e retornam respostas com status codes corretos

**Características:**

- Não contêm lógica de negócio
- Não fazem queries diretas ao banco (exceto em casos muito simples)
- Não conhecem detalhes de implementação dos serviços
- São os únicos que conhecem o Fastify (`app`, `req`, `res`)

**Exemplo:**

```typescript
// src/routes/auth/sign-in.ts
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { signIn, generateTokens } from "@/services/auth";
import { signInSchema, jwtResponseSchema } from "@/schemas/auth";

export const signInRoute: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/sign-in",
    {
      schema: {
        summary: "Sign in",
        tags: ["Auth"],
        body: signInSchema,
        response: {
          200: jwtResponseSchema,
          401: z.object({ message: z.string() }),
        },
      },
    },
    async (req, res) => {
      try {
        const { email, password } = req.body;
        const { tokenData } = await signIn({ email, password });

        const tokens = await generateTokens({
          tokenData,
          signer: app.jwt.sign.bind(app.jwt),
          accessTokenExpiresIn: env.JWT_EXPIRES_IN,
          refreshTokenExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
        });

        return res.status(200).send(tokens);
      } catch (error) {
        if (error instanceof Error && error.message === "Invalid credentials") {
          return res.status(401).send({ message: "Invalid credentials" });
        }
        throw error;
      }
    }
  );
};
```

### Serviços (`src/services/`)

Os serviços contêm **toda a lógica de negócio** da aplicação:

- **Lógica de negócio**: Implementam as regras de negócio da aplicação
- **Acesso ao banco**: Fazem queries usando Drizzle ORM
- **Validações de negócio**: Verificam condições específicas do domínio
- **Transformações de dados**: Processam e transformam dados conforme necessário

**Características:**

- Funções puras que recebem dados tipados e retornam dados tipados
- Não conhecem o Fastify (não recebem `app`, `req` ou `res`)
- Podem lançar erros que serão tratados nas rotas
- Tipos inferidos dos schemas Zod usando `z.infer<typeof schema>`
- Organizados por recurso em diretórios (ex: `auth/`, `user/`)

**Estrutura de um serviço:**

```
src/services/
├── auth/
│   ├── sign-in.service.ts
│   ├── sign-up.service.ts
│   └── index.ts          # Exporta todos os serviços
└── user/
    ├── create.service.ts
    ├── find.service.ts
    ├── list.service.ts
    └── index.ts
```

**Exemplo:**

```typescript
// src/services/auth/sign-in.service.ts
import { eq } from "drizzle-orm";
import type { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { verifyPassword } from "@/lib/password";
import type { signInSchema } from "@/schemas/auth";

type SignInPayload = z.infer<typeof signInSchema>;

const signIn = async ({ email, password }: SignInPayload) => {
  const result = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (result.length === 0) {
    throw new Error("Invalid credentials");
  }

  const user = result[0];
  const isValidPassword = await verifyPassword(password, user.password);

  if (!isValidPassword) {
    throw new Error("Invalid credentials");
  }

  return {
    user: { id: user.id, email: user.email, name: user.name },
    tokenData: { sub: user.id, email: user.email, type: "access" },
  };
};

export { signIn };
```

**Padrão de Nomenclatura:**

- Arquivos: `{acao}.service.ts` (ex: `sign-in.service.ts`, `create.service.ts`)
- Funções: `{acao}{Recurso}` em camelCase (ex: `signIn`, `createUser`, `listUsers`)
- Exportação: Named exports (não default exports)

**Diferença entre Serviços e Utilitários (`src/lib/`):**

- **Serviços**: Contêm lógica de negócio específica do domínio (ex: `signIn`, `createUser`)
- **Utilitários**: Funções auxiliares genéricas e reutilizáveis (ex: `hashPassword`, `generateTokens`)

### Utilitários (`src/lib/`)

Os utilitários são funções auxiliares genéricas e reutilizáveis:

- **Funções auxiliares**: Operações comuns que não são específicas de um domínio
- **Reutilizáveis**: Podem ser usadas por serviços, rotas e outros utilitários
- **Sem lógica de negócio**: Não contêm regras de negócio específicas da aplicação

**Características:**

- Funções puras e genéricas
- Não conhecem o Fastify
- Não acessam banco de dados diretamente
- Podem ser usadas em qualquer contexto (serviços, rotas, CLI, etc.)

**Estrutura:**

```
src/lib/
├── password.ts    # hashPassword, verifyPassword
└── tokens.ts      # generateTokens
```

**Exemplo:**

```typescript
// src/lib/tokens.ts
type TokenData = {
  sub: string;
  email: string;
  type: "access";
};

type TokenSigner = (
  payload: TokenData,
  options?: { expiresIn?: string }
) => Promise<string>;

export async function generateTokens({
  tokenData,
  signer,
  accessTokenExpiresIn,
  refreshTokenExpiresIn,
}: {
  tokenData: TokenData;
  signer: TokenSigner;
  accessTokenExpiresIn: string;
  refreshTokenExpiresIn: string;
}) {
  const accessToken = await signer(tokenData, {
    expiresIn: accessTokenExpiresIn,
  });

  const refreshToken = await signer(tokenData, {
    expiresIn: refreshTokenExpiresIn,
  });

  return {
    access_token: accessToken,
    refresh_token: refreshToken,
  };
}

export type { TokenData, TokenSigner };
```

**Quando usar Utilitários vs Serviços:**

- **Utilitários**: Operações genéricas que podem ser usadas em qualquer contexto (ex: hash de senha, geração de tokens, formatação de datas)
- **Serviços**: Operações específicas do domínio da aplicação que contêm regras de negócio (ex: autenticação de usuário, criação de usuário com validações)

### Schemas (`src/schemas/`)

Os schemas Zod são a **fonte única de verdade** para validação e tipagem:

- **Validação**: Usados nas rotas para validar entrada e saída
- **Tipagem**: Usados nos serviços para inferir tipos TypeScript
- **Documentação**: Automaticamente geram documentação OpenAPI no Scalar

**Características:**

- Organizados por recurso em diretórios (ex: `auth/`, `user/`)
- Cada arquivo exporta múltiplos schemas relacionados
- Tipos são inferidos usando `z.infer<typeof schema>`
- Podem usar `createSelectSchema` do `drizzle-zod` para schemas baseados em tabelas

**Padrão de Nomenclatura:**

Todos os schemas devem seguir o padrão de nomenclatura consistente:

- **`{action}{Resource}OptionsSchema`**: Para schemas de parâmetros de URL (params) e query strings
  - Exemplos: `getCategoryOptionsSchema`, `listExpensesOptionsSchema`, `findUserOptionsSchema`
  - **Importante**: Use `OptionsSchema` ao invés de `ParamsSchema` para manter consistência
- **`{action}{Resource}PayloadSchema`**: Para schemas de corpo da requisição (body)
  - Exemplos: `createExpensePayloadSchema`, `updateUserPayloadSchema`, `signInPayloadSchema`
- **`{action}{Resource}ResponseSchema`**: Para schemas de resposta
  - Exemplos: `getCategoryResponseSchema`, `listExpensesResponseSchema`, `createUserResponseSchema`

**Estrutura:**

```
src/schemas/
├── auth/
│   └── index.ts          # signInSchema, signUpSchema, jwtResponseSchema
└── user/
    └── index.ts          # userSchema, createUserSchema, etc.
```

**Exemplo:**

```typescript
// src/schemas/category/index.ts
import { z } from "zod";

// OptionsSchema para parâmetros de URL e query strings
export const getCategoryOptionsSchema = z.object({
  slug: z.string(),
});

export const listCategoriesOptionsSchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(25).optional(),
  offset: z.coerce.number().min(0).default(0).optional(),
});

// ResponseSchema para respostas
export const getCategoryResponseSchema = z.object({
  slug: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  color: z.string(),
  icon: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string().nullable(),
  deletedAt: z.string().nullable(),
});

export const listCategoriesResponseSchema = z.array(getCategoryResponseSchema);
```

**Nota importante sobre nomenclatura:**

- ✅ **Use `OptionsSchema`** para parâmetros de URL (`params`) e query strings (`querystring`)
- ❌ **Não use `ParamsSchema`** - este padrão foi substituído por `OptionsSchema` para manter consistência

**Uso em Rotas:**

```typescript
import { signInSchema, jwtResponseSchema } from '@/schemas/auth';

// No schema da rota
body: signInSchema,
response: {
  200: jwtResponseSchema,
}
```

**Uso em Serviços:**

```typescript
import type { signInSchema } from "@/schemas/auth";
import type { z } from "zod";

type SignInPayload = z.infer<typeof signInSchema>;

const signIn = async (payload: SignInPayload) => {
  // payload é tipado automaticamente
};
```

### Fluxo de Dados

O fluxo típico de uma requisição segue este padrão:

```
1. Requisição HTTP → Rota
2. Rota valida entrada usando Schema Zod
3. Rota chama Serviço com dados validados
4. Serviço executa lógica de negócio (pode acessar banco, validar regras, etc.)
5. Serviço retorna dados ou lança erro
6. Rota trata erro ou formata resposta usando Schema Zod
7. Rota retorna resposta HTTP
```

**Diagrama:**

```mermaid
flowchart LR
    A[HTTP Request] --> B[Route]
    B --> C{Validate Schema}
    C -->|Invalid| D[400 Error]
    C -->|Valid| E[Service]
    E --> F{Business Logic}
    F -->|Error| G[Throw Error]
    F -->|Success| H[Return Data]
    G --> I[Route Error Handler]
    H --> J[Route Format Response]
    I --> K[HTTP Error Response]
    J --> L[HTTP Success Response]
```

### Benefícios desta Arquitetura

1. **Testabilidade**: Serviços podem ser testados isoladamente, sem depender do Fastify
2. **Reutilização**: Serviços podem ser reutilizados em diferentes contextos (CLI, jobs, etc.)
3. **Manutenibilidade**: Lógica de negócio centralizada e fácil de encontrar
4. **Type Safety**: Tipos compartilhados entre rotas e serviços através dos schemas
5. **Separação de Concerns**: Cada camada tem responsabilidade bem definida

## Convenções de Código

### TypeScript

- **Strict Mode**: Sempre habilitado para garantir type safety
- **Tipos explícitos**: Preferir tipos explícitos quando a inferência não é clara
- **Evitar `any`**: Usar `unknown` ou tipos específicos ao invés de `any`
- **Imports**: Usar imports nomeados quando possível
- **Path Aliases**: Usar `@/` para imports relativos ao `src/` (configurado no `tsconfig.json`)

#### Path Aliases

O projeto usa path aliases para facilitar imports:

```typescript
// ✅ Correto - usando path alias
import { db } from "@/db";
import { env } from "@/env";
import { webhooks } from "@/db/schema";

// ❌ Evitar - imports relativos longos
import { db } from "../../db";
import { env } from "../../env";
```

Configuração no `tsconfig.json`:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### Validação com Zod

- Todos os requests devem ser validados usando schemas Zod
- Schemas devem ser definidos próximos às rotas que os utilizam
- Usar `fastify-type-provider-zod` para type safety end-to-end
- O servidor está configurado com `ZodTypeProvider` e compiladores de validação/serialização

#### Configuração do Servidor

O servidor usa `fastify-type-provider-zod` para garantir type safety:

```typescript
import { fastify } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";

const app = fastify().withTypeProvider<ZodTypeProvider>();
app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);
```

#### Schemas Zod Básicos

```typescript
import { z } from "zod";

const createUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
});

// O tipo é inferido automaticamente
type CreateUserInput = z.infer<typeof createUserSchema>;
```

#### Schemas com Drizzle-Zod

Para schemas baseados em tabelas do banco:

```typescript
import { createSelectSchema } from "drizzle-zod";
import { users } from "@/db/schema";

// Schema completo
const userSchema = createSelectSchema(users);

// Schema parcial
const userPublicSchema = createSelectSchema(users).pick({
  id: true,
  name: true,
  email: true,
});
```

### Rotas

#### Padrão de Rotas com Validação Zod

Todas as rotas que precisam de validação devem usar `FastifyPluginAsyncZod` e seguir este padrão:

- **Tipo**: Usar `FastifyPluginAsyncZod` do `fastify-type-provider-zod`
- **Exportação**: Named exports (não default exports)
- **Schemas**: Cada rota deve definir um schema completo com:
  - `summary`: Descrição curta da rota (aparece na documentação)
  - `tags`: Array de tags para agrupamento na documentação do Scalar
  - `params`: Schema Zod para parâmetros de URL (ex: `/users/:id`) - use `{action}OptionsSchema`
  - `querystring`: Schema Zod para query parameters - use `{action}OptionsSchema`
  - `body`: Schema Zod para corpo da requisição - use `{action}PayloadSchema`
  - `response`: Objeto com schemas por status code (ex: `{ 200: schema, 404: errorSchema }`) - use `{action}ResponseSchema`

#### Estrutura de Schema de Rota

```typescript
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { createSelectSchema } from "drizzle-zod";

const myRoute: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/path/:id",
    {
      schema: {
        summary: "Descrição da rota",
        tags: ["TagName"],
        params: getCategoryOptionsSchema, // Use OptionsSchema para params
        querystring: listExpensesOptionsSchema, // Use OptionsSchema para querystring
        response: {
          200: z.object({
            data: z.string(),
          }),
          404: z.object({
            message: z.string(),
          }),
        },
      },
    },
    async (req, res) => {
      const { id } = req.params; // Tipado automaticamente!
      const { limit } = req.query; // Tipado automaticamente!

      return res.status(200).send({ data: "result" });
    }
  );
};

export { myRoute };
```

#### Integração com Drizzle-Zod

Para rotas que retornam dados do banco, use `createSelectSchema` do `drizzle-zod`:

```typescript
import { createSelectSchema } from "drizzle-zod";
import { webhooks } from "@/db/schema";

// Schema completo da tabela
const webhookSchema = createSelectSchema(webhooks);

// Schema parcial (apenas campos específicos)
const webhookSummarySchema = createSelectSchema(webhooks).pick({
  id: true,
  method: true,
  pathName: true,
  createdAt: true,
});

// Usar no response schema
response: {
  200: webhookSchema,
  // ou
  200: z.object({
    webhooks: z.array(webhookSummarySchema),
  }),
}
```

#### Organização de Rotas em Diretórios

Cada recurso da API deve ter seu próprio diretório em `src/routes/`, e cada rota HTTP deve ser um arquivo separado dentro do diretório do recurso.

**Estrutura de Diretórios:**

```
src/routes/
├── auth/
│   ├── sign-in.ts      # POST /auth/sign-in
│   ├── sign-up.ts      # POST /auth/sign-up (exemplo futuro)
│   └── index.ts        # Agrega todas as rotas de auth
├── users/
│   ├── list.ts         # GET /users
│   ├── get.ts          # GET /users/:id
│   ├── create.ts       # POST /users
│   ├── update.ts       # PUT /users/:id
│   ├── delete.ts       # DELETE /users/:id
│   ├── schemas.ts      # Schemas Zod compartilhados
│   └── index.ts        # Agrega todas as rotas de users
└── root.ts             # Rotas simples podem ficar na raiz
```

**Padrão de Arquivo de Rota Individual:**

Cada arquivo de rota deve:

- Exportar uma função nomeada seguindo o padrão `{action}{Resource}Route` (ex: `signInRoute`, `listUsersRoute`, `createUserRoute`)
- Usar `FastifyPluginAsyncZod` como tipo
- Registrar apenas uma rota HTTP específica
- Incluir schema completo com summary, tags, params, body, response

Exemplo:

```typescript
// src/routes/users/get.ts
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { users } from "@/db/schema";
import { userSchema } from "./schemas";

export const getUserRoute: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/:id",
    {
      schema: {
        summary: "Get user by ID",
        tags: ["Users"],
        params: z.object({
          id: z.uuid(),
        }),
        response: {
          200: userSchema,
          404: z.object({ message: z.string() }),
        },
      },
    },
    async (req, res) => {
      // Handler implementation
    }
  );
};
```

**Padrão de Arquivo index.ts:**

O arquivo `index.ts` de cada recurso deve:

- Importar todas as rotas do diretório
- Criar um plugin `FastifyPluginAsyncZod` que registra todas as rotas usando `app.register()`
- Exportar o plugin com nome `{resource}Route` (ex: `authRoute`, `usersRoute`)

Exemplo:

```typescript
// src/routes/users/index.ts
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

import { createUserRoute } from "./create";
import { deleteUserRoute } from "./delete";
import { getUserRoute } from "./get";
import { listUsersRoute } from "./list";
import { updateUserRoute } from "./update";

export const usersRoute: FastifyPluginAsyncZod = async (app) => {
  await app.register(listUsersRoute);
  await app.register(getUserRoute);
  await app.register(createUserRoute);
  await app.register(updateUserRoute);
  await app.register(deleteUserRoute);
};
```

**Schemas Compartilhados:**

Schemas Zod compartilhados devem ser definidos em `src/schemas/{recurso}/index.ts`:

```typescript
// src/schemas/user/index.ts
import { createSelectSchema } from "drizzle-zod";
import { z } from "zod";

import { users } from "@/db/schema";

export const userSchema = createSelectSchema(users).omit({ password: true });
export const createUserPayloadSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});
```

**Importante:** Schemas não devem ficar dentro de `src/routes/`. Todos os schemas Zod devem estar em `src/schemas/` para serem compartilhados entre rotas e serviços.

#### Registro de Rotas no Servidor

As rotas são registradas **manualmente** no `server.ts`:

```typescript
import { authRoute } from "@/routes/auth";
import { usersRoute } from "@/routes/users";

app.register(authRoute, { prefix: "/auth" });
app.register(usersRoute, { prefix: "/users" });
```

#### Quando Usar Cada Padrão

- **`FastifyPluginAsyncZod`**: Use para rotas que precisam de validação, documentação no Scalar, ou type safety (padrão recomendado)
- **Função async simples**: Use apenas para rotas muito simples sem validação (raramente usado)

#### Exemplo Completo de Rota

Exemplo completo seguindo todos os padrões, usando serviços:

```typescript
// src/routes/users/get.ts
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";

import { findUser } from "@/services/user/find.service";
import { findUserOptionsSchema, findUserResponseSchema } from "@/schemas/user";

export const getUserRoute: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/:id",
    {
      schema: {
        summary: "Get user by ID",
        tags: ["Users"],
        params: findUserOptionsSchema,
        response: {
          200: findUserResponseSchema,
          404: z.object({ message: z.string() }),
        },
      },
    },
    async (req, res) => {
      try {
        const { id } = req.params;
        const user = await findUser(id);
        const { password: _, ...userWithoutPassword } = user;
        return res.status(200).send(userWithoutPassword);
      } catch (error) {
        if (error instanceof Error && error.message === "User not found") {
          return res.status(404).send({ message: "User not found" });
        }
        throw error;
      }
    }
  );
};
```

**Nota:** Em casos muito simples onde não há lógica de negócio complexa, pode ser aceitável fazer queries diretas na rota. No entanto, o padrão recomendado é sempre usar serviços para manter a consistência e facilitar testes.

#### Tags para Documentação

Use tags consistentes para agrupar rotas na documentação:

- `"Webhooks"`: Rotas relacionadas a webhooks
- `"Users"`: Rotas relacionadas a usuários
- `"External"`: Rotas externas (como webhook capture)
- `"Health"`: Rotas de health check

#### Path Aliases

O projeto usa path aliases configurados no `tsconfig.json`:

- `@/` aponta para `./src/`
- Exemplo: `import { db } from "@/db"` ao invés de `import { db } from "../db"`

### Banco de Dados

- Usar Drizzle ORM para todas as queries
- Schemas devem ser definidos em `src/db/schema/`
- Usar migrations para mudanças no schema
- IDs devem usar `uuidv7` para UUIDs version 7

#### Padrão de Nomenclatura de Migrations

Todas as migrations devem seguir o padrão de nomenclatura: `{contador}_{ação}_{tabela}`

**Formato:**

- `{contador}`: Número sequencial com 4 dígitos (ex: `0000`, `0001`, `0002`)
- `{ação}`: Ação sendo realizada (ex: `create_table`, `add_column`, `drop_column`, `alter_column`)
- `{tabela}`: Nome da tabela afetada (ex: `users`, `categories`, `sources`)

**Exemplos:**

- `0000_create_table_users.sql` - Cria a tabela `users`
- `0001_create_table_categories.sql` - Cria a tabela `categories`
- `0002_create_table_sources.sql` - Cria a tabela `sources`
- `0003_add_deleted_at_column_table_users.sql` - Adiciona coluna `deleted_at` na tabela `users`
- `0004_add_index_email_table_users.sql` - Adiciona índice na coluna `email` da tabela `users`
- `0005_alter_column_name_table_users.sql` - Altera a coluna `name` da tabela `users`

**Regras:**

- Cada migration deve criar/modificar apenas uma tabela por vez
- O contador deve ser sequencial e único
- Use snake_case para nomes de tabelas e colunas
- Seja descritivo na ação: `create_table`, `add_column`, `drop_column`, `alter_column`, `add_index`, `drop_index`, etc.

### Plugins

- Plugins devem usar `fastify-plugin` quando precisam expor decorators globalmente
- Plugins devem ser tipados corretamente com TypeScript
- Documentar plugins complexos com comentários

## Scripts e Comandos

### Desenvolvimento

- **`pnpm dev`**: Inicia o servidor em modo desenvolvimento com hot-reload
- **`pnpm start`**: Inicia o servidor em modo produção (requer build prévio)

### Formatação e Linting

- **`pnpm format`**: Formata o código usando Biome
- **`pnpm lint`**: Executa o linter e corrige problemas automaticamente

### Banco de Dados

- **`pnpm db:generate`**: Gera migrations baseadas nos schemas
- **`pnpm db:migrate`**: Executa migrations pendentes
- **`pnpm db:push`**: Sincroniza o schema diretamente com o banco (desenvolvimento)
- **`pnpm db:drop`**: Remove migrations do banco (interativo)
- **`pnpm db:reset`**: Reseta completamente o banco (drop todas as tabelas, aplica migrations e executa seeds)
- **`pnpm db:seed`**: Popula o banco com dados iniciais
- **`pnpm db:studio`**: Abre o Drizzle Studio para visualizar o banco

## Variáveis de Ambiente

As variáveis de ambiente devem ser definidas em um arquivo `.env` na raiz do projeto e validadas usando Zod através do arquivo `src/env.ts`.

### Validação de Variáveis de Ambiente

O projeto usa Zod para validar e tipar variáveis de ambiente:

```typescript
// src/env.ts
import z from "zod";

const schema = z.object({
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  DATABASE_URL: z.url(),
});

export const env = schema.parse(process.env);
```

### Uso

```typescript
import { env } from "@/env";

// env.PORT é tipado como number
// env.NODE_ENV é tipado como "development" | "production"
// env.DATABASE_URL é tipado como string (URL válida)
```

### Variáveis Comuns

- `DATABASE_URL`: URL de conexão com o banco de dados PostgreSQL (obrigatória)
- `PORT`: Porta em que o servidor irá rodar (padrão: 3000)
- `NODE_ENV`: Ambiente de execução (`development` ou `production`, padrão: `development`)

### Benefícios

- Validação em tempo de inicialização (erros aparecem antes da aplicação iniciar)
- Type safety para variáveis de ambiente
- Valores padrão configuráveis
- Coerção automática de tipos (ex: string para number)

## Type Safety

- Usar `fastify-type-provider-zod` para garantir type safety entre validação e handlers
- Tipos devem ser inferidos dos schemas Zod quando possível
- Evitar type assertions desnecessárias
- Com `FastifyPluginAsyncZod`, os tipos de `req.params`, `req.query`, `req.body` e `res` são inferidos automaticamente dos schemas definidos

## Tratamento de Erros

- Usar `@fastify/sensible` para helpers de erro HTTP
- Retornar erros apropriados com status codes corretos
- Validar inputs antes de processar

## Documentação da API

### Scalar API Reference

O projeto usa **Scalar API Reference** para documentação interativa da API:

- **URL**: `/docs` (configurado no `server.ts`)
- **Configuração**: Usa `@fastify/swagger` com `jsonSchemaTransform` para gerar OpenAPI schema
- **Integração**: Schemas definidos nas rotas são automaticamente convertidos para OpenAPI

#### Configuração no Servidor

```typescript
import { fastifySwagger } from "@fastify/swagger";
import ScalarApiReference from "@scalar/fastify-api-reference";
import { jsonSchemaTransform } from "fastify-type-provider-zod";

app.register(fastifySwagger, {
  openapi: {
    info: {
      title: "API Title",
      description: "API Description",
      version: "1.0.0",
    },
  },
  transform: jsonSchemaTransform,
});

app.register(ScalarApiReference, {
  routePrefix: "/docs",
});
```

#### Tags e Organização

- Use `tags` no schema das rotas para agrupar endpoints na documentação
- Tags aparecem como seções na interface do Scalar
- Mantenha tags consistentes entre rotas relacionadas

## Testes

- Testes devem estar na pasta `test/`
- Usar a estrutura de testes do Node.js (`node --test`)
- Testes devem ser independentes e não dependerem de ordem de execução
