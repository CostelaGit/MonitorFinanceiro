# Proposal

## Why

O usuário precisa de uma aplicação pessoal centralizada para registrar receitas, despesas do dia a dia, contas recorrentes e dívidas, conseguindo acessar os mesmos dados tanto no computador quanto no celular. Hoje não há um sistema no repositório; esta proposta define o MVP do **MonitorFinanceiro** como um Web App responsivo/PWA com sincronização em nuvem, focado em três visões principais: acompanhamento da evolução patrimonial/investimentos, previsão de término das dívidas e visualização financeira em calendário.

## What Changes

- Criação do projeto greenfield em **Next.js (App Router) + TypeScript + Tailwind CSS**, configurado como **PWA** instalável em dispositivos móveis.
- Integração com **Supabase (Postgres + Auth)** para autenticação de usuário e sincronização em nuvem entre computador e celular, com isolamento por usuário via Row Level Security (RLS).
- Cadastro e acompanhamento de **receitas**, **despesas pontuais** e **despesas recorrentes** (aluguel, assinaturas, contas mensais) com resumo de fluxo de caixa mensal.
- Cadastro de **dívidas com prazo/parcelamento** (valor da parcela, total de parcelas, data de início/vencimento) para permitir o cálculo automático de **quando cada dívida e o conjunto total serão quitados**, com acompanhamento de parcelas pagas/pendentes. *(Nota: na confirmação de escopo, o usuário selecionou despesas recorrentes; incluímos também dívidas parceladas fixas sem juros porque o pedido original exige explicitamente a verificação de término das dívidas. Empréstimos com juros/amortização composta e fechamento de fatura de cartão ficam fora do MVP.)*
- Registro manual de **saldos e aportes de patrimônio/investimentos** por categoria ou ativo, com visualização gráfica da evolução ao longo do tempo.
- **Visualizador de calendário mensal** consolidando receitas, despesas lançadas, vencimentos de contas recorrentes e parcelas de dívidas por dia.
- **Landing page pública para recrutadores na rota `/`** apresentando a proposta do projeto, funcionalidades, stack e arquitetura técnica, links/informações configuráveis do autor (GitHub, LinkedIn, contato) e CTAs para `/login`, `/signup` ou `/dashboard` (quando já autenticado). O Dashboard autenticado passa a residir em `/dashboard`.

## Capabilities

### New Capabilities

- `landing-page`: Página inicial pública (`/`) voltada para recrutadores, exibindo visão geral do projeto, funcionalidades, stack/arquitetura, links configuráveis do autor e navegação para login/cadastro ou dashboard.
- `user-auth`: Autenticação de usuário (cadastro, login, logout e sessão persistente) via Supabase Auth, garantindo acesso privado e isolado aos dados financeiros via RLS.
- `cashflow-tracking`: Gerenciamento de receitas, despesas pontuais e despesas recorrentes mensais, com categorias, status (pago/pendente/recebido) e resumo mensal de fluxo de caixa.
- `debt-payoff`: Gerenciamento de dívidas parceladas/com prazo determinado, marcação de parcelas pagas e cálculo da previsão de quitação (meses restantes, saldo devedor e data estimada de término por dívida e consolidado).
- `net-worth-tracking`: Registro manual de ativos/categorias de investimento, snapshots de saldo e aportes, e visualização gráfica da evolução de patrimônio e investimentos ao longo do tempo.
- `financial-calendar`: Calendário mensal interativo exibindo entradas, saídas, contas recorrentes e parcelas de dívidas no dia correspondente, com resumo diário ao selecionar uma data.
- `mobile-pwa`: Experiência mobile-first responsiva e configuração de Progressive Web App (manifest, ícones, viewport e navegação adaptada para celular) permitindo instalação na tela inicial e sincronização entre dispositivos.

### Modified Capabilities

<!-- Nenhuma capacidade existente — projeto greenfield. -->

## Impact

- Repositório greenfield (`MonitorFinanceiro`): criação da estrutura inicial Next.js, Tailwind CSS, componentes de UI, gráficos e configuração PWA.
- Banco de dados: schema SQL e migrations para Supabase Postgres com tabelas protegidas por RLS (`categories`, `transactions`, `recurring_expenses`, `debts`, `debt_installments`, `assets`, `asset_snapshots`).
- Variáveis de ambiente necessárias: `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Dependências previstas: `next`, `react`, `tailwindcss`, `@supabase/supabase-js`, `@supabase/ssr`, biblioteca de gráficos (ex.: `recharts`), ícones (`lucide-react`) e validação (`zod`).
