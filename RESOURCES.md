## Recursos HTTP Utilizados

Esta seção documenta todos os recursos HTTP (endpoints) utilizados nos hooks e services do projeto. Atualmente são mockados com localStorage, mas representam a estrutura completa da API futura.

### Autenticação

#### POST /auth/sign-in

**Descrição:** Autentica um usuário e retorna token de acesso

**Método:** POST

**Endpoint:** `/auth/sign-in`

**Request Body:**

```json
{
  "email": "string",
  "password": "string"
}
```

**Response:**

```json
{
  "access_token": "string",
  "refresh_token": "string",
  "expires_in": 900
}
```

**Usado em:**

- `src/modules/auth/services/auth.service.ts` - função `signIn`
- `src/modules/auth/hooks/use-auth.hook.ts` - hook `useAuth` (via signInMutation)

**Observações:**

- Retorna erro se email ou senha inválidos
- `access_token` deve ser armazenado e enviado em requisições subsequentes
- `refresh_token` pode ser usado para obter um novo access token quando expirar
- `expires_in` é o tempo de expiração do access token em segundos

#### POST /auth/sign-up

**Descrição:** Cria uma nova conta de usuário

**Método:** POST

**Endpoint:** `/auth/sign-up`

**Request Body:**

```json
{
  "email": "string",
  "password": "string",
  "name": "string"
}
```

**Response:**

```json
{
  "user": {
    "id": "uuid",
    "email": "string",
    "name": "string",
    "createdAt": "ISO date string"
  },
  "token": "string"
}
```

**Usado em:**

- `src/modules/auth/services/auth.service.ts` - função `signUp`
- `src/modules/auth/hooks/use-auth.hook.ts` - hook `useAuth` (via signUpMutation)

**Observações:**

- Retorna erro se email já cadastrado
- Senha deve ter no mínimo 6 caracteres (validação client-side)

#### POST /auth/sign-out

**Descrição:** Desautentica o usuário atual

**Método:** POST

**Endpoint:** `/auth/sign-out`

**Request Body:** Nenhum (usa token do header)

**Response:** 204 No Content

**Usado em:**

- `src/modules/auth/services/auth.service.ts` - função `signOut`
- `src/modules/auth/hooks/use-auth.hook.ts` - hook `useAuth` (via signOut)

**Observações:**

- Atualmente apenas limpa localStorage no client
- API deve invalidar token no servidor

#### GET /auth/me

**Descrição:** Retorna informações do usuário autenticado

**Método:** GET

**Endpoint:** `/auth/me`

**Headers:**

- `Authorization: Bearer {token}`

**Response:**

```json
{
  "id": "uuid",
  "email": "string",
  "name": "string",
  "createdAt": "ISO date string"
}
```

**Usado em:**

- `src/modules/auth/services/auth.service.ts` - função `getCurrentUser`
- `src/modules/auth/providers/auth-provider.provider.tsx` - query `useQuery(["auth", "user"])`

**Observações:**

- Retorna null se token inválido ou expirado
- Usado para verificar autenticação em rotas protegidas

### Planejamentos

#### GET /plannings

**Descrição:** Lista todos os planejamentos com suporte a paginação e filtros

**Método:** GET

**Endpoint:** `/plannings`

**Query Parameters:**

- `limit` (query) - number - Limite de resultados (1-100, padrão: 25, opcional)
- `offset` (query) - number - Offset para paginação (padrão: 0, opcional)
- `ownerId` (query) - uuid - Filtrar por ID do dono (opcional)

**Headers:**

- `Authorization: Bearer {token}` (requerido)

**Response:**

```json
{
  "plannings": [
    {
      "id": "uuid",
      "name": "string",
      "description": "string | null",
      "ownerId": "uuid",
      "createdAt": "ISO date string",
      "updatedAt": "ISO date string | null"
    }
  ],
  "total": "number"
}
```

**Usado em:**

- `src/routes/plannings/list.ts` - rota `listPlanningsRoute`

**Observações:**

- Retorna apenas planejamentos não deletados (soft delete)
- Suporta paginação via limit e offset
- Se autenticado e não fornecer ownerId, filtra automaticamente pelos plannings do usuário
- Pode filtrar por ownerId na query (permite ver plannings de outros usuários se necessário)
- Retorna total de registros encontrados
- Requer autenticação
- `updatedAt` será `null` se o planejamento nunca foi atualizado

#### GET /plannings/:id

**Descrição:** Obtém um planejamento específico por ID

**Método:** GET

**Endpoint:** `/plannings/:id`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento

**Headers:**

- `Authorization: Bearer {token}` (requerido)

**Response:**

```json
{
  "id": "uuid",
  "name": "string",
  "description": "string | null",
  "ownerId": "uuid",
  "createdAt": "ISO date string",
  "updatedAt": "ISO date string | null"
}
```

**Usado em:**

- `src/routes/plannings/get.ts` - rota `getPlanningRoute`

**Observações:**

- Retorna 404 se planejamento não encontrado ou deletado
- Não retorna planejamentos com soft delete
- `updatedAt` será `null` se o planejamento nunca foi atualizado

#### POST /plannings

**Descrição:** Cria um novo planejamento

**Método:** POST

**Endpoint:** `/plannings`

**Headers:**

- `Authorization: Bearer {token}` (requerido para obter ownerId do usuário autenticado)

**Request Body:**

```json
{
  "name": "string",
  "description": "string | null"
}
```

**Response:**

```json
{
  "id": "uuid",
  "name": "string",
  "description": "string | null",
  "ownerId": "uuid",
  "createdAt": "ISO date string",
  "updatedAt": null
}
```

**Usado em:**

- `src/routes/plannings/create.ts` - rota `createPlanningRoute`

**Observações:**

- Nome é obrigatório
- Description é opcional
- OwnerId é obtido automaticamente do usuário autenticado (via JWT)
- Retorna 401 se usuário não estiver autenticado
- `createdAt` é preenchido automaticamente
- `updatedAt` será `null` na criação (só é preenchido em updates)

#### PUT /plannings/:id

**Descrição:** Atualiza um planejamento existente

**Método:** PUT

**Endpoint:** `/plannings/:id`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento

**Headers:**

- `Authorization: Bearer {token}` (requerido)

**Request Body:**

```json
{
  "name": "string",
  "description": "string | null"
}
```

**Response:**

```json
{
  "id": "uuid",
  "name": "string",
  "description": "string | null",
  "ownerId": "uuid",
  "createdAt": "ISO date string",
  "updatedAt": "ISO date string"
}
```

**Usado em:**

- `src/routes/plannings/update.ts` - rota `updatePlanningRoute`

**Observações:**

- Campos são opcionais (partial update)
- Atualiza automaticamente o campo `updatedAt`
- Retorna 404 se planejamento não encontrado ou deletado
- Retorna 403 se usuário não for o dono
- Apenas o dono pode atualizar
- Não atualiza planejamentos com soft delete

#### DELETE /plannings/:id

**Descrição:** Deleta um planejamento (soft delete - inativa o planejamento)

**Método:** DELETE

**Endpoint:** `/plannings/:id`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento

**Headers:**

- `Authorization: Bearer {token}` (requerido)

**Response:** 204 No Content

**Usado em:**

- `src/routes/plannings/delete.ts` - rota `deletePlanningRoute`

**Observações:**

- Implementa soft delete (marca `deletedAt` com timestamp atual)
- Retorna 404 se planejamento não encontrado ou já deletado
- Retorna 403 se usuário não for o dono
- Apenas o dono pode deletar
- Planejamentos deletados não aparecem em listagens ou buscas
- Para deletar permanentemente, use DELETE /plannings/:id/hard

#### DELETE /plannings/:id/hard

**Descrição:** Deleta um planejamento permanentemente (hard delete - remove do banco de dados)

**Método:** DELETE

**Endpoint:** `/plannings/:id/hard`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento

**Headers:**

- `Authorization: Bearer {token}` (requerido)

**Response:** 204 No Content

**Usado em:**

- `src/routes/plannings/delete-hard.ts` - rota `deleteHardPlanningRoute`

**Observações:**

- Implementa hard delete (remove permanentemente do banco de dados)
- Retorna 404 se planejamento não encontrado
- Retorna 403 se usuário não for o dono
- Apenas o dono pode deletar
- **Ação irreversível** - o planejamento será removido permanentemente
- Funciona mesmo se o planejamento já estiver com soft delete

### Membros

#### GET /plannings/:id/members

**Descrição:** Lista todos os membros de um planejamento

**Método:** GET

**Endpoint:** `/plannings/:id/members`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento

**Headers:**

- `Authorization: Bearer {token}`

**Response:**

```json
[
  {
    "id": "uuid",
    "planningId": "uuid",
    "userId": "uuid",
    "joinedAt": "ISO date string"
  }
]
```

**Usado em:**

- `src/modules/plannings/services/member.service.ts` - função `getMembers`
- `src/modules/plannings/hooks/use-members.hook.ts` - hook `useMembers`

**Observações:**

- Retorna apenas membros (não inclui o dono)
- Usuário deve ser dono ou membro para acessar

#### POST /plannings/:id/members

**Descrição:** Adiciona um membro ao planejamento

**Método:** POST

**Endpoint:** `/plannings/:id/members`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento

**Headers:**

- `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "userId": "uuid"
}
```

**Response:**

```json
{
  "id": "uuid",
  "planningId": "uuid",
  "userId": "uuid",
  "joinedAt": "ISO date string"
}
```

**Usado em:**

- `src/modules/plannings/services/member.service.ts` - função `addMember`
- `src/modules/plannings/services/invite.service.ts` - função `acceptInvite` (chama addMember)

**Observações:**

- Normalmente usado internamente ao aceitar convite
- Cria notificação para outros membros (tipo MEMBER_ADDED)

#### DELETE /plannings/:id/members/:userId

**Descrição:** Remove um membro do planejamento

**Método:** DELETE

**Endpoint:** `/plannings/:id/members/:userId`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento
- `userId` (path) - uuid - ID do usuário a ser removido

**Headers:**

- `Authorization: Bearer {token}`

**Response:** 204 No Content

**Usado em:**

- `src/modules/plannings/services/member.service.ts` - função `removeMember`
- `src/modules/plannings/hooks/use-members.hook.ts` - hook `useRemoveMember`

**Observações:**

- Apenas o dono pode remover membros
- Não pode remover a si mesmo
- Cria notificações para outros membros (tipo MEMBER_REMOVED)

#### POST /plannings/:id/leave

**Descrição:** Permite que um membro saia do planejamento

**Método:** POST

**Endpoint:** `/plannings/:id/leave`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento

**Headers:**

- `Authorization: Bearer {token}`

**Request Body:** Nenhum

**Response:** 204 No Content

**Usado em:**

- `src/modules/plannings/services/member.service.ts` - função `leavePlanning`
- `src/modules/plannings/hooks/use-members.hook.ts` - hook `useLeavePlanning`

**Observações:**

- Apenas membros podem sair (dono não pode)
- Cria notificações para outros membros (tipo MEMBER_LEFT)

#### GET /plannings/:id/members/check

**Descrição:** Verifica se um usuário é membro do planejamento

**Método:** GET

**Endpoint:** `/plannings/:id/members/check`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento

**Query Parameters:**

- `userId` (query) - uuid - ID do usuário (opcional, usa usuário autenticado se não fornecido)

**Headers:**

- `Authorization: Bearer {token}`

**Response:**

```json
{
  "isMember": "boolean"
}
```

**Usado em:**

- `src/modules/plannings/services/member.service.ts` - função `isMember`
- `src/modules/plannings/hooks/use-members.hook.ts` - hook `useIsMember`

**Observações:**

- Retorna true se usuário é dono ou membro

### Convites

#### GET /invites

**Descrição:** Lista todos os convites pendentes do usuário autenticado

**Método:** GET

**Endpoint:** `/invites`

**Headers:**

- `Authorization: Bearer {token}`

**Response:**

```json
[
  {
    "id": "uuid",
    "planningId": "uuid",
    "invitedUserId": "uuid",
    "invitedByUserId": "uuid",
    "email": "string",
    "status": "pending",
    "createdAt": "ISO date string"
  }
]
```

**Usado em:**

- `src/modules/plannings/services/invite.service.ts` - função `getInvites`
- `src/modules/plannings/hooks/use-invites.hook.ts` - hook `useInvites`

**Observações:**

- Retorna apenas convites com status "pending"
- Filtrado automaticamente pelo userId do token

#### GET /plannings/:id/invites

**Descrição:** Lista todos os convites de um planejamento específico

**Método:** GET

**Endpoint:** `/plannings/:id/invites`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento

**Headers:**

- `Authorization: Bearer {token}`

**Response:**

```json
[
  {
    "id": "uuid",
    "planningId": "uuid",
    "invitedUserId": "uuid",
    "invitedByUserId": "uuid",
    "email": "string",
    "status": "pending" | "accepted" | "rejected",
    "createdAt": "ISO date string"
  }
]
```

**Usado em:**

- `src/modules/plannings/services/invite.service.ts` - função `getInvitesByPlanning`
- `src/modules/plannings/hooks/use-invites.hook.ts` - hook `useInvitesByPlanning`

**Observações:**

- Apenas o dono pode ver convites do planejamento
- Retorna todos os status

#### POST /plannings/:id/invites

**Descrição:** Envia um convite para um usuário se juntar ao planejamento

**Método:** POST

**Endpoint:** `/plannings/:id/invites`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento

**Headers:**

- `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "email": "string"
}
```

**Response:**

```json
{
  "id": "uuid",
  "planningId": "uuid",
  "invitedUserId": "uuid",
  "invitedByUserId": "uuid",
  "email": "string",
  "status": "pending",
  "createdAt": "ISO date string"
}
```

**Usado em:**

- `src/modules/plannings/services/invite.service.ts` - função `sendInvite`
- `src/modules/plannings/hooks/use-invites.hook.ts` - hook `useSendInvite`

**Observações:**

- Apenas o dono pode enviar convites
- Retorna erro se usuário já é membro
- Retorna erro se já existe convite pendente
- Cria notificação para o usuário convidado (tipo PLANNING_INVITE)

#### POST /invites/:id/accept

**Descrição:** Aceita um convite pendente

**Método:** POST

**Endpoint:** `/invites/:id/accept`

**Parâmetros:**

- `id` (path) - uuid - ID do convite

**Headers:**

- `Authorization: Bearer {token}`

**Request Body:** Nenhum

**Response:** 204 No Content

**Usado em:**

- `src/modules/plannings/services/invite.service.ts` - função `acceptInvite`
- `src/modules/plannings/hooks/use-invites.hook.ts` - hook `useAcceptInvite`

**Observações:**

- Apenas o usuário convidado pode aceitar
- Adiciona usuário como membro automaticamente
- Atualiza status do convite para "accepted"
- Marca notificação relacionada como lida

#### POST /invites/:id/reject

**Descrição:** Rejeita um convite pendente

**Método:** POST

**Endpoint:** `/invites/:id/reject`

**Parâmetros:**

- `id` (path) - uuid - ID do convite

**Headers:**

- `Authorization: Bearer {token}`

**Request Body:** Nenhum

**Response:** 204 No Content

**Usado em:**

- `src/modules/plannings/services/invite.service.ts` - função `rejectInvite`
- `src/modules/plannings/hooks/use-invites.hook.ts` - hook `useRejectInvite`

**Observações:**

- Apenas o usuário convidado pode rejeitar
- Atualiza status do convite para "rejected"
- Marca notificação relacionada como lida

### Despesas

#### GET /plannings/:id/expenses

**Descrição:** Lista despesas de um planejamento com filtros opcionais

**Método:** GET

**Endpoint:** `/plannings/:id/expenses`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento

**Query Parameters:**

- `year` (query) - number - Filtrar por ano (opcional)
- `month` (query) - number - Filtrar por mês 1-12 (opcional)
- `status` (query) - string - Filtrar por status: "paid", "pending", "overdue" (opcional)
- `category` (query) - string - Filtrar por categoria slug (opcional)
- `search` (query) - string - Buscar por descrição (opcional)

**Headers:**

- `Authorization: Bearer {token}`

**Response:**

```json
[
  {
    "id": "uuid",
    "description": "string",
    "amount": "number",
    "category": "string",
    "dueDate": "ISO date string",
    "paidDate": "ISO date string | null",
    "status": "paid" | "pending" | "overdue",
    "month": "number",
    "year": "number",
    "planningId": "uuid"
  }
]
```

**Usado em:**

- `src/modules/expenses/services/storage.service.ts` - função `getYearData` (via expenses)
- `src/modules/expenses/hooks/use-expenses.hook.ts` - hook `useYearData`

**Observações:**

- Filtros podem ser combinados
- Status é calculado automaticamente baseado em dueDate e paidDate

#### GET /plannings/:id/expenses/:year

**Descrição:** Obtém todas as despesas de um ano específico

**Método:** GET

**Endpoint:** `/plannings/:id/expenses/:year`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento
- `year` (path) - number - Ano (ex: 2024)

**Headers:**

- `Authorization: Bearer {token}`

**Response:**

```json
{
  "year": "number",
  "expenses": [
    {
      "id": "uuid",
      "description": "string",
      "amount": "number",
      "category": "string",
      "dueDate": "ISO date string",
      "paidDate": "ISO date string | null",
      "status": "paid" | "pending" | "overdue",
      "month": "number",
      "year": "number",
      "planningId": "uuid"
    }
  ],
  "planningId": "uuid"
}
```

**Usado em:**

- `src/modules/expenses/services/storage.service.ts` - função `getYearData`
- `src/modules/expenses/hooks/use-expenses.hook.ts` - hook `useYearData`

**Observações:**

- Retorna estrutura YearData com expenses do ano
- Usado para dashboard e relatórios mensais

#### POST /plannings/:id/expenses

**Descrição:** Cria uma nova despesa

**Método:** POST

**Endpoint:** `/plannings/:id/expenses`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento

**Headers:**

- `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "description": "string",
  "amount": "number",
  "category": "string",
  "dueDate": "ISO date string",
  "paidDate": "ISO date string | null",
  "status": "paid" | "pending" | "overdue",
  "month": "number",
  "year": "number"
}
```

**Response:**

```json
{
  "id": "uuid",
  "description": "string",
  "amount": "number",
  "category": "string",
  "dueDate": "ISO date string",
  "paidDate": "ISO date string | null",
  "status": "paid" | "pending" | "overdue",
  "month": "number",
  "year": "number",
  "planningId": "uuid"
}
```

**Usado em:**

- `src/modules/expenses/services/expense.service.ts` - função `createExpense`
- `src/modules/expenses/hooks/use-expenses.hook.ts` - hook `useCreateExpense`

**Observações:**

- Status pode ser calculado automaticamente se não fornecido
- Month e year são extraídos de dueDate se não fornecidos

#### PUT /plannings/:id/expenses/:expenseId

**Descrição:** Atualiza uma despesa existente

**Método:** PUT

**Endpoint:** `/plannings/:id/expenses/:expenseId`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento
- `expenseId` (path) - uuid - ID da despesa

**Headers:**

- `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "description": "string",
  "amount": "number",
  "category": "string",
  "dueDate": "ISO date string",
  "paidDate": "ISO date string | null",
  "status": "paid" | "pending" | "overdue",
  "month": "number",
  "year": "number"
}
```

**Response:**

```json
{
  "id": "uuid",
  "description": "string",
  "amount": "number",
  "category": "string",
  "dueDate": "ISO date string",
  "paidDate": "ISO date string | null",
  "status": "paid" | "pending" | "overdue",
  "month": "number",
  "year": "number",
  "planningId": "uuid"
}
```

**Usado em:**

- `src/modules/expenses/services/expense.service.ts` - função `updateExpense`
- `src/modules/expenses/hooks/use-expenses.hook.ts` - hook `useUpdateExpense`

**Observações:**

- Todos os campos são opcionais (partial update)
- Status é recalculado se paidDate ou dueDate mudarem

#### DELETE /plannings/:id/expenses/:expenseId

**Descrição:** Deleta uma despesa

**Método:** DELETE

**Endpoint:** `/plannings/:id/expenses/:expenseId`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento
- `expenseId` (path) - uuid - ID da despesa

**Query Parameters:**

- `year` (query) - number - Ano da despesa (necessário para localizar)

**Headers:**

- `Authorization: Bearer {token}`

**Response:** 204 No Content

**Usado em:**

- `src/modules/expenses/services/expense.service.ts` - função `deleteExpense`
- `src/modules/expenses/hooks/use-expenses.hook.ts` - hook `useDeleteExpense`

**Observações:**

- Year é necessário porque despesas são organizadas por ano

### Entradas

#### GET /incomes

**Descrição:** Lista todas as entradas com suporte a paginação e filtros

**Método:** GET

**Endpoint:** `/incomes`

**Query Parameters:**

- `limit` (query) - number - Limite de resultados (1-100, padrão: 25, opcional)
- `offset` (query) - number - Offset para paginação (padrão: 0, opcional)
- `planningId` (query) - uuid - Filtrar por ID do planejamento (opcional)
- `year` (query) - number - Filtrar por ano (opcional)
- `month` (query) - number - Filtrar por mês 1-12 (opcional)
- `sourceSlug` (query) - string - Filtrar por source slug (opcional)

**Headers:**

- `Authorization: Bearer {token}` (requerido)

**Response:**

```json
{
  "incomes": [
    {
      "id": "uuid",
      "planningId": "uuid",
      "description": "string",
      "amount": "string",
      "sourceSlug": "string",
      "month": "number",
      "year": "number",
      "createdAt": "ISO date string",
      "updatedAt": "ISO date string | null"
    }
  ],
  "total": "number"
}
```

**Usado em:**

- `src/routes/incomes/list.ts` - rota `listIncomesRoute`

**Observações:**

- Suporta paginação via limit e offset
- Filtros podem ser combinados
- Retorna total de registros encontrados
- Requer autenticação
- `updatedAt` será `null` se a entrada nunca foi atualizada

#### GET /incomes/:id

**Descrição:** Obtém uma entrada específica por ID

**Método:** GET

**Endpoint:** `/incomes/:id`

**Parâmetros:**

- `id` (path) - uuid - ID da entrada

**Headers:**

- `Authorization: Bearer {token}` (requerido)

**Response:**

```json
{
  "id": "uuid",
  "planningId": "uuid",
  "description": "string",
  "amount": "string",
  "sourceSlug": "string",
  "month": "number",
  "year": "number",
  "createdAt": "ISO date string",
  "updatedAt": "ISO date string | null"
}
```

**Usado em:**

- `src/routes/incomes/get.ts` - rota `getIncomeRoute`

**Observações:**

- Retorna 404 se entrada não encontrada
- `updatedAt` será `null` se a entrada nunca foi atualizada

#### POST /incomes

**Descrição:** Cria uma nova entrada

**Método:** POST

**Endpoint:** `/incomes`

**Headers:**

- `Authorization: Bearer {token}` (requerido para obter usuário autenticado)

**Request Body:**

```json
{
  "planningId": "uuid",
  "description": "string",
  "amount": "number",
  "sourceSlug": "string",
  "month": "number",
  "year": "number"
}
```

**Response:**

```json
{
  "id": "uuid",
  "planningId": "uuid",
  "description": "string",
  "amount": "string",
  "sourceSlug": "string",
  "month": "number",
  "year": "number",
  "createdAt": "ISO date string",
  "updatedAt": null
}
```

**Usado em:**

- `src/routes/incomes/create.ts` - rota `createIncomeRoute`

**Observações:**

- Todos os campos são obrigatórios
- `planningId` deve referenciar um planejamento existente e não deletado
- `sourceSlug` deve ser um slug válido de sources
- `month` deve ser entre 1 e 12
- `year` deve ser entre 2000 e 3000
- `createdAt` é preenchido automaticamente
- `updatedAt` será `null` na criação (só é preenchido em updates)

#### PUT /incomes/:id

**Descrição:** Atualiza uma entrada existente

**Método:** PUT

**Endpoint:** `/incomes/:id`

**Parâmetros:**

- `id` (path) - uuid - ID da entrada

**Headers:**

- `Authorization: Bearer {token}` (requerido)

**Request Body:**

```json
{
  "description": "string",
  "amount": "number",
  "sourceSlug": "string",
  "month": "number",
  "year": "number"
}
```

**Response:**

```json
{
  "id": "uuid",
  "planningId": "uuid",
  "description": "string",
  "amount": "string",
  "sourceSlug": "string",
  "month": "number",
  "year": "number",
  "createdAt": "ISO date string",
  "updatedAt": "ISO date string"
}
```

**Usado em:**

- `src/routes/incomes/update.ts` - rota `updateIncomeRoute`

**Observações:**

- Campos são opcionais (partial update)
- Atualiza automaticamente o campo `updatedAt` com a data/hora atual
- Retorna 404 se entrada não encontrada
- Verifica se o planejamento relacionado existe e não está deletado

#### DELETE /incomes/:id

**Descrição:** Deleta uma entrada permanentemente (hard delete)

**Método:** DELETE

**Endpoint:** `/incomes/:id`

**Parâmetros:**

- `id` (path) - uuid - ID da entrada

**Headers:**

- `Authorization: Bearer {token}` (requerido)

**Response:** 204 No Content

**Usado em:**

- `src/routes/incomes/delete.ts` - rota `deleteIncomeRoute`

**Observações:**

- Implementa hard delete (remove permanentemente do banco de dados)
- Retorna 404 se entrada não encontrada
- **Ação irreversível** - a entrada será removida permanentemente
- Requer autenticação

#### GET /plannings/:id/incomes

**Descrição:** Lista entradas de um planejamento com filtros opcionais

**Método:** GET

**Endpoint:** `/plannings/:id/incomes`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento

**Query Parameters:**

- `year` (query) - number - Filtrar por ano (opcional)
- `month` (query) - number - Filtrar por mês 1-12 (opcional)
- `sourceSlug` (query) - string - Filtrar por source slug (opcional)
- `search` (query) - string - Buscar por descrição (opcional)

**Headers:**

- `Authorization: Bearer {token}`

**Response:**

```json
[
  {
    "id": "uuid",
    "planningId": "uuid",
    "description": "string",
    "amount": "string",
    "sourceSlug": "string",
    "month": "number",
    "year": "number",
    "createdAt": "ISO date string",
    "updatedAt": "ISO date string | null"
  }
]
```

**Usado em:**

- `src/modules/expenses/services/storage.service.ts` - função `getYearData` (via incomes)
- `src/modules/expenses/hooks/use-incomes.hook.ts` - hook `useYearData`

**Observações:**

- Filtros podem ser combinados

#### GET /plannings/:id/incomes/:year

**Descrição:** Obtém todas as entradas de um ano específico

**Método:** GET

**Endpoint:** `/plannings/:id/incomes/:year`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento
- `year` (path) - number - Ano (ex: 2024)

**Headers:**

- `Authorization: Bearer {token}`

**Response:**

```json
{
  "year": "number",
  "incomes": [
    {
      "id": "uuid",
      "planningId": "uuid",
      "description": "string",
      "amount": "string",
      "sourceSlug": "string",
      "month": "number",
      "year": "number",
      "createdAt": "ISO date string",
      "updatedAt": "ISO date string | null"
    }
  ],
  "planningId": "uuid"
}
```

**Usado em:**

- `src/modules/expenses/services/storage.service.ts` - função `getYearData`
- `src/modules/expenses/hooks/use-incomes.hook.ts` - hook `useYearData`

**Observações:**

- Retorna estrutura YearData com incomes do ano
- Usado para dashboard e cálculos mensais

#### POST /plannings/:id/incomes

**Descrição:** Cria uma nova entrada

**Método:** POST

**Endpoint:** `/plannings/:id/incomes`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento

**Headers:**

- `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "planningId": "uuid",
  "description": "string",
  "amount": "number",
  "sourceSlug": "string",
  "month": "number",
  "year": "number"
}
```

**Response:**

```json
{
  "id": "uuid",
  "planningId": "uuid",
  "description": "string",
  "amount": "string",
  "sourceSlug": "string",
  "month": "number",
  "year": "number",
  "createdAt": "ISO date string",
  "updatedAt": null
}
```

**Usado em:**

- `src/modules/expenses/services/income.service.ts` - função `createIncome`
- `src/modules/expenses/hooks/use-incomes.hook.ts` - hook `useCreateIncome`

**Observações:**

- Todos os campos são obrigatórios
- `planningId` deve referenciar um planejamento existente
- `sourceSlug` deve ser um slug válido
- `createdAt` é preenchido automaticamente
- `updatedAt` será `null` na criação (só é preenchido em updates)

#### PUT /plannings/:id/incomes/:incomeId

**Descrição:** Atualiza uma entrada existente

**Método:** PUT

**Endpoint:** `/plannings/:id/incomes/:incomeId`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento
- `incomeId` (path) - uuid - ID da entrada

**Headers:**

- `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "description": "string",
  "amount": "number",
  "sourceSlug": "string",
  "month": "number",
  "year": "number"
}
```

**Response:**

```json
{
  "id": "uuid",
  "planningId": "uuid",
  "description": "string",
  "amount": "string",
  "sourceSlug": "string",
  "month": "number",
  "year": "number",
  "createdAt": "ISO date string",
  "updatedAt": "ISO date string"
}
```

**Usado em:**

- `src/modules/expenses/services/income.service.ts` - função `updateIncome`
- `src/modules/expenses/hooks/use-incomes.hook.ts` - hook `useUpdateIncome`

**Observações:**

- Todos os campos são opcionais (partial update)
- Atualiza automaticamente o campo `updatedAt` com a data/hora atual

#### DELETE /plannings/:id/incomes/:incomeId

**Descrição:** Deleta uma entrada

**Método:** DELETE

**Endpoint:** `/plannings/:id/incomes/:incomeId`

**Parâmetros:**

- `id` (path) - uuid - ID do planejamento
- `incomeId` (path) - uuid - ID da entrada

**Query Parameters:**

- `year` (query) - number - Ano da entrada (necessário para localizar)

**Headers:**

- `Authorization: Bearer {token}`

**Response:** 204 No Content

**Usado em:**

- `src/modules/expenses/services/income.service.ts` - função `deleteIncome`
- `src/modules/expenses/hooks/use-incomes.hook.ts` - hook `useDeleteIncome`

**Observações:**

- Implementa hard delete (remove permanentemente do banco de dados)
- **Ação irreversível** - a entrada será removida permanentemente

### Notificações

#### GET /notifications

**Descrição:** Lista todas as notificações do usuário autenticado

**Método:** GET

**Endpoint:** `/notifications`

**Headers:**

- `Authorization: Bearer {token}`

**Response:**

```json
[
  {
    "id": "uuid",
    "userId": "uuid",
    "type": "planning_invite" | "expense_paid" | "reminder" | "member_added" | "member_removed" | "member_left",
    "title": "string",
    "message": "string",
    "data": "object",
    "read": "boolean",
    "createdAt": "ISO date string"
  }
]
```

**Usado em:**

- `src/modules/notifications/services/notification.service.ts` - função `getNotifications`
- `src/modules/notifications/hooks/use-notifications.hook.ts` - hook `useNotifications`

**Observações:**

- Ordenado por data de criação (mais recentes primeiro)
- Filtrado automaticamente pelo userId do token

#### GET /notifications/unread-count

**Descrição:** Retorna o número de notificações não lidas

**Método:** GET

**Endpoint:** `/notifications/unread-count`

**Headers:**

- `Authorization: Bearer {token}`

**Response:**

```json
{
  "count": "number"
}
```

**Usado em:**

- `src/modules/notifications/services/notification.service.ts` - função `getUnreadCount`
- `src/modules/notifications/hooks/use-notifications.hook.ts` - hook `useUnreadCount`

**Observações:**

- Usado para badge de contador

#### POST /notifications

**Descrição:** Cria uma nova notificação (endpoint interno)

**Método:** POST

**Endpoint:** `/notifications`

**Headers:**

- `Authorization: Bearer {token}`

**Request Body:**

```json
{
  "type": "planning_invite" | "expense_paid" | "reminder" | "member_added" | "member_removed" | "member_left",
  "title": "string",
  "message": "string",
  "data": "object",
  "userId": "uuid"
}
```

**Response:**

```json
{
  "id": "uuid",
  "userId": "uuid",
  "type": "string",
  "title": "string",
  "message": "string",
  "data": "object",
  "read": "false",
  "createdAt": "ISO date string"
}
```

**Usado em:**

- `src/modules/notifications/services/notification.service.ts` - função `createNotification`
- Chamado internamente por outros services (invite.service.ts, member.service.ts)

**Observações:**

- Endpoint interno, não exposto diretamente ao cliente
- Criado automaticamente em eventos do sistema

#### PUT /notifications/:id/read

**Descrição:** Marca uma notificação como lida

**Método:** PUT

**Endpoint:** `/notifications/:id/read`

**Parâmetros:**

- `id` (path) - uuid - ID da notificação

**Headers:**

- `Authorization: Bearer {token}`

**Request Body:** Nenhum

**Response:**

```json
{
  "id": "uuid",
  "userId": "uuid",
  "type": "string",
  "title": "string",
  "message": "string",
  "data": "object",
  "read": "true",
  "createdAt": "ISO date string"
}
```

**Usado em:**

- `src/modules/notifications/services/notification.service.ts` - função `markAsRead`
- `src/modules/notifications/hooks/use-notifications.hook.ts` - hook `useMarkAsRead`

**Observações:**

- Apenas o dono da notificação pode marcar como lida

#### PUT /notifications/read-all

**Descrição:** Marca todas as notificações do usuário como lidas

**Método:** PUT

**Endpoint:** `/notifications/read-all`

**Headers:**

- `Authorization: Bearer {token}`

**Request Body:** Nenhum

**Response:** 204 No Content

**Usado em:**

- `src/modules/notifications/services/notification.service.ts` - função `markAllAsRead`
- `src/modules/notifications/hooks/use-notifications.hook.ts` - hook `useMarkAllAsRead`

**Observações:**

- Marca todas as notificações do usuário autenticado

#### DELETE /notifications/:id

**Descrição:** Deleta uma notificação específica

**Método:** DELETE

**Endpoint:** `/notifications/:id`

**Parâmetros:**

- `id` (path) - uuid - ID da notificação

**Headers:**

- `Authorization: Bearer {token}`

**Response:** 204 No Content

**Usado em:**

- `src/modules/notifications/services/notification.service.ts` - função `dismissNotification`
- `src/modules/notifications/hooks/use-notifications.hook.ts` - hook `useDismissNotification`

**Observações:**

- Apenas o dono da notificação pode deletar

#### DELETE /notifications

**Descrição:** Deleta todas as notificações do usuário

**Método:** DELETE

**Endpoint:** `/notifications`

**Headers:**

- `Authorization: Bearer {token}`

**Request Body:** Nenhum

**Response:** 204 No Content

**Usado em:**

- `src/modules/notifications/services/notification.service.ts` - função `dismissAll`
- `src/modules/notifications/hooks/use-notifications.hook.ts` - hook `useDismissAll`

**Observações:**

- Deleta todas as notificações do usuário autenticado

### Recursos de Referência

#### GET /categories

**Descrição:** Lista todas as categorias disponíveis

**Método:** GET

**Endpoint:** `/categories`

**Headers:**

- `Authorization: Bearer {token}` (opcional, pode ser público)

**Response:**

```json
[
  {
    "slug": "string",
    "title": "string",
    "description": "string",
    "color": "string",
    "icon": "string"
  }
]
```

**Usado em:**

- `src/modules/categories/services/category.service.ts` - função `getCategories`
- `src/modules/categories/hooks/use-categories.hook.ts` - hook `useCategories`

**Observações:**

- Lista fixa de categorias pré-definidas
- Pode ser cacheável

#### GET /categories/:slug

**Descrição:** Obtém uma categoria específica por slug

**Método:** GET

**Endpoint:** `/categories/:slug`

**Parâmetros:**

- `slug` (path) - string - Slug da categoria

**Headers:**

- `Authorization: Bearer {token}` (requerido)

**Response:**

```json
{
  "slug": "string",
  "title": "string",
  "description": "string",
  "color": "string",
  "icon": "string"
}
```

**Usado em:**

- `src/modules/categories/services/category.service.ts` - função `getCategoryBySlug`
- `src/modules/categories/hooks/use-categories.hook.ts` - hook `useCategory`

**Observações:**

- Retorna 404 se categoria não encontrada

#### GET /sources

**Descrição:** Lista todas as fontes de renda disponíveis

**Método:** GET

**Endpoint:** `/sources`

**Headers:**

- `Authorization: Bearer {token}` (opcional, pode ser público)

**Response:**

```json
[
  {
    "slug": "string",
    "title": "string",
    "description": "string",
    "color": "string",
    "icon": "string"
  }
]
```

**Usado em:**

- `src/modules/sources/services/source.service.ts` - função `getSources`
- `src/modules/sources/hooks/use-sources.hook.ts` - hook `useSources`

**Observações:**

- Lista fixa de fontes pré-definidas
- Pode ser cacheável

#### GET /sources/:slug

**Descrição:** Obtém uma fonte específica por slug

**Método:** GET

**Endpoint:** `/sources/:slug`

**Parâmetros:**

- `slug` (path) - string - Slug da fonte

**Headers:**

- `Authorization: Bearer {token}` (requerido)

**Response:**

```json
{
  "slug": "string",
  "title": "string",
  "description": "string",
  "color": "string",
  "icon": "string"
}
```

**Usado em:**

- `src/modules/sources/services/source.service.ts` - função `getSourceBySlug`
- `src/modules/sources/hooks/use-sources.hook.ts` - hook `useSource`

**Observações:**

- Retorna 404 se fonte não encontrada

#### GET /status

**Descrição:** Lista todos os status de despesas disponíveis

**Método:** GET

**Endpoint:** `/status`

**Headers:**

- `Authorization: Bearer {token}` (opcional, pode ser público)

**Response:**

```json
[
  {
    "slug": "string",
    "title": "string",
    "description": "string",
    "color": "string",
    "icon": "string",
    "createdAt": "ISO date string",
    "updatedAt": "ISO date string"
  }
]
```

**Usado em:**

- `src/modules/status/services/status.service.ts` - função `getStatuses`
- `src/modules/status/hooks/use-statuses.hook.ts` - hook `useStatuses`

**Observações:**

- Lista fixa de status pré-definidos
- Pode ser cacheável
- Retorna apenas status não deletados (deletedAt é null)

#### GET /status/:slug

**Descrição:** Obtém um status específico por slug

**Método:** GET

**Endpoint:** `/status/:slug`

**Parâmetros:**

- `slug` (path) - string - Slug do status

**Headers:**

- `Authorization: Bearer {token}` (requerido)

**Response:**

```json
{
  "slug": "string",
  "title": "string",
  "description": "string",
  "color": "string",
  "icon": "string",
  "createdAt": "ISO date string",
  "updatedAt": "ISO date string"
}
```

**Usado em:**

- `src/modules/status/services/status.service.ts` - função `getStatusBySlug`
- `src/modules/status/hooks/use-statuses.hook.ts` - hook `useStatus`

**Observações:**

- Retorna 404 se status não encontrado ou deletado

## Observações Importantes

1. **Autenticação:** Atualmente usa tokens mock armazenados em localStorage. A API real precisará implementar JWT ou similar.

2. **Permissões:**

   - Apenas o dono pode editar/deletar planejamento
   - Apenas o dono pode remover membros
   - Membros podem sair autonomamente
   - Membros podem visualizar e gerenciar despesas/entradas do planejamento

3. **Validações:** Todos os schemas Zod devem ser replicados na API para validação server-side.

4. **Notificações:** Criadas automaticamente quando:

   - Convite é enviado
   - Membro é adicionado/removido/sai
   - Despesa é paga (futuro)

5. **Cálculos:** Status de despesas é calculado automaticamente baseado em `due_date` e `paid_date`.

6. **Filtros:** Despesas podem ser filtradas por:
   - Mês/Ano
   - Status (paid, pending, overdue)
   - Categoria
   - Busca por descrição
