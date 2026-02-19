# Moneyfy API

API backend para o projeto Moneyfy, construída com Fastify, TypeScript e Drizzle ORM.

## Tecnologias

- **Fastify**: Framework web rápido e eficiente
- **TypeScript**: Tipagem estática para JavaScript
- **Drizzle ORM**: ORM moderno e type-safe
- **Zod**: Validação de schemas com type inference
- **PostgreSQL**: Banco de dados relacional
- **Biome**: Linter e formatter rápido

## Pré-requisitos

- Node.js (versão 18 ou superior)
- pnpm (versão 10.20.0)
- PostgreSQL

## Instalação

```bash
# Instalar dependências
pnpm install

# Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com suas configurações
```

## Scripts Disponíveis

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

## Estrutura do Projeto

```
moneyfy-api/
├── src/
│   ├── server.ts          # Servidor principal da aplicação
│   ├── routes/            # Rotas da API (endpoints)
│   ├── plugins/           # Plugins do Fastify
│   └── db/                # Banco de dados
│       ├── schema/        # Schemas do Drizzle ORM
│       └── seed.ts        # Script de seed
├── dist/                  # Código compilado (gerado)
└── drizzle/               # Migrations geradas
```

## Padrões e Convenções

Consulte o arquivo [PATTERNS.md](./PATTERNS.md) para detalhes sobre padrões e convenções do projeto.

## Documentação

- [Fastify Documentation](https://fastify.dev/docs/latest/)
- [Drizzle ORM Documentation](https://orm.drizzle.team/)
- [Zod Documentation](https://zod.dev/)
