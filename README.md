# MonitorFinanceiro

Aplicação para controle e análise de finanças pessoais, pensada para uso no computador e no celular (Web App responsivo / PWA) com sincronização em nuvem via Supabase.

## Objetivo

Centralizar o acompanhamento da vida financeira em um só lugar: registrar o que você recebe, lançar os gastos do dia a dia, acompanhar dívidas até a quitação e visualizar a evolução do seu patrimônio.

## Funcionalidades Planejadas (MVP)

- **Landing Page para Recrutadores (`/`):** Apresentação enxuta do projeto, stack, arquitetura e links configuráveis do autor.
- **Autenticação e Isolamento:** Login/cadastro com Supabase Auth e proteção de dados por usuário (RLS).
- **Receitas e Gastos (`/transacoes`):** Cadastro de entradas, despesas pontuais e despesas recorrentes mensais.
- **Gestão de Dívidas e Previsão de Término (`/dividas`):** Controle de parcelas, saldo devedor e cálculo estimado de quando cada dívida será quitada.
- **Evolução de Patrimônio e Investimentos (`/patrimonio`):** Registro manual de ativos, snapshots/aportes e gráfico de evolução ao longo do tempo.
- **Visualizador em Calendário (`/calendario`):** Visão mensal/diária consolidando recebimentos, gastos, recorrentes e parcelas de dívidas.
- **Acesso pelo Celular (PWA):** Interface responsiva (mobile-first) instalável na tela inicial.

## Stack Técnica

- **Framework:** Next.js (App Router) + TypeScript
- **Estilização:** Tailwind CSS
- **Banco e Auth:** Supabase (Postgres + Auth + RLS)
- **Validação:** Zod
- **Gráficos e Ícones:** Recharts + Lucide React
- **Testes:** Vitest

## Configuração Inicial

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar variáveis de ambiente

Copie o arquivo de exemplo e preencha com os dados do seu projeto no Supabase (`Project Settings -> API`):

```bash
cp .env.example .env.local
```

No Windows (PowerShell):

```powershell
Copy-Item .env.example .env.local
```

Variáveis necessárias:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 3. Executar em desenvolvimento

```bash
npm run dev
```

Acesse `http://localhost:3000`.

### 4. Scripts úteis

- `npm run dev` — inicia o servidor de desenvolvimento
- `npm run build` — gera o build de produção
- `npm run start` — serve o build de produção
- `npm run lint` — executa o ESLint
- `npm test` — executa os testes unitários com Vitest

## Status do Projeto

Implementação do MVP concluída (`personal-finance-monitor`). Especificações e planejamento em `openspec/`.

## Checklist: Conectar Supabase e Testar Sincronização

1. **Criar projeto no Supabase** e copiar `Project URL` e `anon public key` em `Project Settings -> API` para `.env.local` (baseado em `.env.example`).
2. **Aplicar a migration inicial** executando o conteúdo de `supabase/migrations/20261230200000_init_schema.sql` no SQL Editor do Supabase (ou via `supabase db push` / MCP).
3. **Publicar ou expor na rede** (ex.: deploy na Vercel com `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` configuradas).
4. **Testar sincronização entre dispositivos:**
   - Acesse a aplicação no computador, crie uma conta em `/signup` e faça login em `/login`.
   - Registre uma receita, despesa ou dívida no computador.
   - Abra a mesma URL no celular, faça login com a mesma conta e confirme que os dados aparecem imediatamente.
   - Instale como PWA pelo navegador do celular ("Adicionar à tela inicial") e valide a navegação em tela cheia (`standalone`).
