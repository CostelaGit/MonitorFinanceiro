# Tasks

## 1. Setup do Projeto e Configuração Base

- [x] 1.1 Inicializar projeto Next.js (App Router, TypeScript, Tailwind CSS, ESLint) no diretório raiz `MonitorFinanceiro` e verificar que `npm run build` conclui sem erros.
- [x] 1.2 Instalar dependências principais (`@supabase/supabase-js`, `@supabase/ssr`, `zod`, `recharts`, `lucide-react`) e configurar runner de testes unitários (`vitest`), verificando instalação e execução de `npm test`.
- [x] 1.3 Criar helpers de moeda (conversão BRL <-> centavos `bigint`/`number`) e datas puras (`YYYY-MM-DD` sem desvio de fuso horário, ajuste de `due_day` para o último dia do mês), acompanhados de testes unitários passando em `npm test`.
- [x] 1.4 Adicionar `.env.example` com `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`, e documentar instruções iniciais de configuração no `README.md`, verificando que ambos os arquivos existem e descrevem o passo a passo.

## 2. Banco de Dados Supabase e Autenticação

- [x] 2.1 Criar migration SQL inicial em `supabase/migrations/` definindo tabelas (`categories`, `transactions`, `recurring_expenses`, `debts`, `debt_installments`, `assets`, `asset_snapshots`), constraints, índices e políticas RLS isolando dados por `(select auth.uid()) = user_id`; validar sintaxe SQL revisando PKs, FKs, `ON DELETE CASCADE` e políticas CRUD para cada tabela.
- [x] 2.2 Configurar clientes Supabase SSR (browser/server) e proteção de rotas no middleware/proxy para manter `/`, `/login` e `/signup` públicos e redirecionar usuários não autenticados em `/dashboard`, `/transacoes`, `/dividas`, `/patrimonio` e `/calendario` para `/login`; verificar via build e teste de rota que páginas privadas exigem sessão e `/` abre sem login.
- [x] 2.3 Implementar páginas `/login` e `/signup` com validação Zod, mensagens de erro seguras, redirecionamento pós-login para `/dashboard` e ação de logout; verificar fluxos de renderização, validação de formulário e redirecionamento.

## 3. Fluxo de Caixa (Receitas, Despesas e Recorrentes)

- [x] 3.1 Implementar lógica de projeção mensal (despesas recorrentes ativas respeitando `min(due_day, lastDayOfMonth)` sem duplicar quando houver transação vinculada no mês) e cálculo do resumo mensal, com testes unitários cobrindo mês bissexto, fevereiro e despesas pausadas.
- [x] 3.2 Implementar CRUD de categorias, receitas e despesas pontuais (incluindo alternância de status `pending`/`settled` e validação Zod para valores positivos) na rota `/transacoes`, verificando persistência, atualização de totais e rejeição de entradas inválidas.
- [x] 3.3 Implementar CRUD e pausa/reativação de despesas recorrentes em `/transacoes`, verificando que contas pausadas deixam de ser projetadas nos meses futuros sem alterar registros históricos.

## 4. Controle de Dívidas e Previsão de Quitação

- [ ] 4.1 Implementar função pura de geração do cronograma de parcelas e cálculo de previsão de quitação (meses restantes, saldo devedor, data de término por dívida e data consolidada livre de dívidas), com testes unitários cobrindo dívida com parcelas já pagas, múltiplas dívidas e estado quitado.
- [ ] 4.2 Implementar CRUD de dívidas parceladas, geração em lote em `debt_installments`, marcação/reversão de parcelas pagas e barra de progresso na rota `/dividas`, verificando atualização do saldo devedor, transição para `Quitada` e data geral de término.

## 5. Evolução de Patrimônio e Investimentos

- [ ] 5.1 Implementar cálculo de série temporal patrimonial com carry-forward do último saldo de cada ativo ativo e filtro por janela de tempo (`3m`, `6m`, `12m`, `all`), com testes unitários validando ativos atualizados em datas distintas e variação entre períodos.
- [ ] 5.2 Implementar CRUD de ativos, registro/edição de snapshots de saldo e aportes (rejeitando valores negativos), quebra por classe de ativo e gráfico interativo (Recharts) na rota `/patrimonio`, verificando estado vazio e atualização do gráfico após novo snapshot.

## 6. Visualizador de Calendário Financeiro

- [ ] 6.1 Implementar agregador de eventos diários unificando receitas, despesas pontuais, despesas recorrentes projetadas/liquidadas e parcelas de dívidas por `YYYY-MM-DD`, com testes unitários cobrindo filtros por tipo e cálculo do saldo líquido do dia.
- [ ] 6.2 Implementar grade mensal interativa, navegação entre meses, filtros por tipo e painel/drawer de detalhamento diário (incluindo atalho para adicionar lançamento na data selecionada) na rota `/calendario`, verificando responsividade em 360px e desktop.

## 7. Landing Page, Dashboard, Layout Mobile-First e PWA

- [ ] 7.1 Criar `src/lib/site-config.ts` com placeholders editáveis de autor/recrutador (nome, cargo, bio, GitHub, LinkedIn, repositório, e-mail/portfólio opcionais) e helper para filtrar links vazios, acompanhado de teste unitário validando omissão de links vazios.
- [ ] 7.2 Implementar landing page pública institucional enxuta na rota `/` (hero, funcionalidades, stack/arquitetura, sobre o autor/links e CTAs para `/login`, `/signup` ou `/dashboard` quando autenticado), verificando renderização sem login, estado autenticado e ausência de overflow em 360px.
- [ ] 7.3 Implementar Dashboard `/dashboard` consolidando resumo do mês, próxima dívida a quitar / data geral de quitação, patrimônio atual com variação recente e próximos vencimentos do calendário, verificando carregamento sem erros em conta vazia e com dados.
- [ ] 7.4 Implementar shell responsivo nas rotas autenticadas com barra lateral no desktop (`>= 768px`) e barra de navegação inferior no mobile (`< 768px`) cobrindo Dashboard (`/dashboard`), Transações, Dívidas, Patrimônio e Calendário, verificando ausência de overflow horizontal a partir de 360px.
- [ ] 7.5 Configurar `src/app/manifest.ts`, ícones (`192x192` e `512x512`), `themeColor` e metadados `appleWebApp` no layout raiz; verificar que o endpoint `/manifest.webmanifest` retorna JSON válido com `display: "standalone"`.

## 8. Verificação Integrada

- [ ] 8.1 Executar `npm run lint`, `npm test` e `npm run build` em conjunto, corrigindo quaisquer erros ou avisos de tipagem e build.
- [ ] 8.2 Validar os requisitos de UX responsiva (mobile 360px e desktop) e confirmar em checklist no `README.md` como conectar o projeto Supabase e testar sincronização entre dois dispositivos.

## Workflow follow-up

- Após a implementação e revisão, arquivar o change `personal-finance-monitor` no OpenSpec e confirmar os specs sincronizados.
