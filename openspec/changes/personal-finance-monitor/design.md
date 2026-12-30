# Design

## Context

O repositório `MonitorFinanceiro` é greenfield (contém apenas `openspec/`). A motivação e o escopo funcional estão em `proposal.md`. As restrições confirmadas com o usuário são:
- **Plataforma:** Web App responsivo / PWA (Next.js + Tailwind CSS) instalável no celular.
- **Persistência e Auth:** Nuvem com Supabase (Postgres + Auth) para sincronização entre computador e celular.
- **Dívidas:** Despesas recorrentes mensais e dívidas parceladas fixas (sem juros) para suportar a previsão de término das dívidas.
- **Patrimônio/Investimentos:** Registro manual de saldos e aportes por categoria/ativo com gráfico de evolução.

## Goals / Non-Goals

**Goals:**
- Estrutura simples e manutenível em **Next.js (App Router) + TypeScript + Tailwind CSS**, sem backend customizado separado (Server Components / Server Actions + Supabase SSR).
- Modelo de dados relacional seguro no **Supabase Postgres**, com **Row Level Security (RLS)** habilitada em todas as tabelas e política explícita `(select auth.uid()) = user_id`.
- Cálculos monetários precisos sem erros de ponto flutuante (armazenamento em `integer`/`bigint` de centavos).
- Experiência mobile-first com navegação inferior no celular, barra lateral no desktop e manifest PWA válido.
- Arquitetura pronta para evolução futura (ex.: juros em empréstimos, faturas de cartão, modo offline).

**Non-Goals:**
- Cálculo de juros compostos, amortização Price/SAC ou antecipação de parcelas no MVP.
- Fechamento/ciclo de fatura de cartão de crédito.
- Integração com Open Finance ou APIs externas de cotações de ações/Cripto/CDI.
- Sincronização offline completa com fila de conflitos (PWA aqui foca em instalabilidade e experiência mobile; leitura/escrita requer conexão com o Supabase).
- Multi-moeda (MVP assume BRL `R$`).

## Decisions

### 1. Stack e Estrutura de Aplicação
- **Decisão:** Next.js (App Router) + TypeScript + Tailwind CSS + Recharts + Lucide Icons + Zod.
- **Alternativas consideradas:** Expo (React Native + Web) — descartado pelo usuário em favor de Web App/PWA pela simplicidade de deploy e acesso imediato no navegador.
- **Estrutura de rotas:**
  - `/` — Landing page pública institucional para recrutadores (sempre acessível; exibe botão "Ir para o Dashboard" quando há sessão ativa)
  - `/login` e `/signup` — autenticação (públicas; redirecionam para `/dashboard` após login/cadastro)
  - `/dashboard` — Dashboard autenticado (resumo mensal, próxima dívida a quitar, evolução patrimonial recente, próximos vencimentos)
  - `/transacoes` — receitas, despesas pontuais e gestão de despesas recorrentes
  - `/dividas` — dívidas parceladas, status das parcelas e projeção de quitação
  - `/patrimonio` — ativos, snapshots/aportes e gráfico de evolução
  - `/calendario` — visualizador mensal e resumo diário

### 2. Autenticação e Segurança no Supabase
- **Decisão:** `@supabase/ssr` com cookies HTTP-only para sessões compatíveis com Server Components, Route Handlers e middleware/proxy de proteção de rotas (`src/middleware.ts` ou `proxy.ts` conforme versão do Next.js instalada).
- **RLS:** Todas as tabelas de domínio possuem coluna `user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE` com índice em `user_id` e políticas separadas de `SELECT`, `INSERT`, `UPDATE`, `DELETE` exigindo `user_id = (select auth.uid())`.
- **Alternativa considerada:** Autenticação customizada ou armazenamento local (`localStorage`/`IndexedDB`) — descartado pois o usuário escolheu sincronização em nuvem via Supabase.

### 3. Modelo de Dados (Valores em Centavos)
- **Decisão:** Armazenar valores monetários em `bigint` representando centavos (ex.: `R$ 1.500,00` = `150000`) e formatar na UI com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
- **Alternativa considerada:** `numeric(14,2)` — viável, mas centavos inteiros eliminam conversões ambíguas no JavaScript/TypeScript.
- **Tabelas principais:**
  - `categories` (`id`, `user_id`, `name`, `kind` [`income` | `expense` | `debt`], `color`, `created_at`)
  - `transactions` (`id`, `user_id`, `category_id`, `type` [`income` | `expense`], `description`, `amount_cents`, `occurred_on` `date`, `status` [`pending` | `settled`], `recurring_expense_id` nullable, `created_at`, `updated_at`)
  - `recurring_expenses` (`id`, `user_id`, `category_id`, `description`, `amount_cents`, `due_day` `smallint` 1–31, `is_active` `boolean`, `start_date` `date`, `created_at`, `updated_at`)
  - `debts` (`id`, `user_id`, `category_id`, `name`, `installment_amount_cents`, `total_installments` `integer`, `first_due_date` `date`, `created_at`, `updated_at`)
  - `debt_installments` (`id`, `user_id`, `debt_id` FK ON DELETE CASCADE, `installment_number` `integer`, `due_date` `date`, `amount_cents`, `status` [`pending` | `paid`], `paid_at` nullable, UNIQUE(`debt_id`, `installment_number`))
  - `assets` (`id`, `user_id`, `name`, `asset_class` [`fixed_income` | `stocks` | `funds` | `crypto` | `cash` | `real_estate` | `other`], `notes`, `is_active` `boolean`, `created_at`, `updated_at`)
  - `asset_snapshots` (`id`, `user_id`, `asset_id` FK ON DELETE CASCADE, `recorded_on` `date`, `balance_cents`, `contribution_cents` default 0, `created_at`, UNIQUE(`asset_id`, `recorded_on`))
- **Índices:** `user_id` em todas as tabelas; `(user_id, occurred_on)` em `transactions`; `(user_id, due_date)` em `debt_installments`; `(user_id, recorded_on)` em `asset_snapshots`.

### 4. Projeção de Despesas Recorrentes e Calendário
- **Decisão:** Projetar despesas recorrentes em tempo de leitura para o mês selecionado, evitando criar linhas antecipadas desnecessárias no banco. Se o `due_day` for maior que o último dia do mês (ex.: 31 em fevereiro), ajustar para `min(due_day, lastDayOfMonth)`. Se existir uma `transaction` vinculada àquela recorrente no mesmo mês (`recurring_expense_id`), exibir o registro real (com seu status `paid`/`pending`) em vez de duplicar a projeção.
- **Benefício:** Pausar ou editar o valor de uma conta recorrente reflete imediatamente nos meses futuros sem migração de dados, preservando histórico já pago.

### 5. Projeção de Quitação de Dívidas
- **Decisão:** Ao criar uma dívida com `total_installments`, gerar explicitamente as `N` linhas em `debt_installments` (marcando as primeiras `initial_paid_count` como `paid`). A previsão de término de uma dívida é o `MAX(due_date)` das parcelas `pending`; a data geral de ficar livre de dívidas é o `MAX(due_date)` de todas as parcelas `pending` do usuário.
- **Alternativa considerada:** Calcular parcelas dinamicamente em runtime — rejeitado porque dificulta marcar parcelas avulsas como pagas e consultar rapidamente os vencimentos no calendário.

### 6. Cálculo de Evolução Patrimonial
- **Decisão:** Para cada data de snapshot no intervalo selecionado, o patrimônio total é calculado somando o último `balance_cents` registrado de cada ativo ativo com data `<=` à data do ponto (carry-forward). Isso garante gráficos contínuos mesmo quando o usuário atualiza um ativo em um dia diferente de outro.

### 7. PWA
- **Decisão:** Usar `src/app/manifest.ts` nativo do Next.js App Router, ícones PNG (`192x192` e `512x512`) e metadados `appleWebApp` / `themeColor` no `layout.tsx`.
- **Nota:** Não incluir service worker complexo de cache de dados autenticados no MVP para evitar vazamento ou exibição de saldos obsoletos; focar em instalabilidade e carregamento rápido.

### 8. Landing Page para Recrutadores e Metadados do Autor
- **Decisão:** Centralizar todas as informações de perfil/portfólio (nome, cargo, bio, URLs de GitHub, LinkedIn, repositório e e-mail/portfólio) em `src/lib/site-config.ts` com placeholders claros.
- **Alternativa considerada:** Variáveis de ambiente ou CMS — descartado por excesso de complexidade para metadados estáticos de portfólio que podem ser editados diretamente no repositório.
- **Comportamento:** A rota `/` permanece sempre pública e renderiza seções enxutas (hero, funcionalidades, stack/arquitetura, sobre o autor e rodapé). Quando o usuário possui sessão ativa, o CTA principal muda para "Ir para o Dashboard" (`/dashboard`). Links opcionais vazios são omitidos da renderização.

## Risks / Trade-offs

- **[Risco] Divergência entre valor antigo e novo de conta recorrente no histórico** → **Mitigação:** Sempre que o usuário marcar uma recorrência do mês como paga, gravar uma `transaction` vinculada ao `recurring_expense_id` preservando o valor pago naquele mês.
- **[Risco] Excesso de registros em `debt_installments` para dívidas muito longas (ex.: 360 meses)** → **Mitigação:** Validar limite razoável no MVP (ex.: até 480 parcelas) e usar inserção em lote (`insert` único no Supabase).
- **[Risco] Erro de fuso horário em datas (`date`) deslocando eventos em 1 dia no calendário** → **Mitigação:** Manipular datas puras no formato `YYYY-MM-DD` sem conversão UTC via `new Date('YYYY-MM-DD')` diretamente na UI; usar helpers explícitos de parse/format local.
- **[Risco] Projeto ainda não vinculado ao Supabase no ambiente do usuário** → **Mitigação:** Fornecer `supabase/migrations/` com SQL completo + `.env.example` documentando as chaves necessárias para execução imediata após criar o projeto Supabase.

## Open Questions

- O usuário deseja categorias padrão pré-populadas automaticamente no primeiro acesso (ex.: Moradia, Alimentação, Transporte, Lazer, Salário) ou começar vazio? *(Pode ser decidido na implementação; padrão sugerido: seed automático de categorias básicas na criação da conta ou botão "Usar categorias padrão".)*
- Qual serviço de hospedagem será usado para acesso pelo celular fora da rede local (ex.: Vercel)? *(Padrão sugerido: Vercel, compatível nativamente com Next.js + Supabase.)*
