# Proposal

## Why

Atualmente o sistema só permite cadastrar despesas recorrentes em um formulário separado, sem suporte a receitas recorrentes (como salário ou pró-labore) nem opção de marcar um lançamento como recorrente no momento da criação. Como o dia de recebimento/pagamento pode variar entre meses (ex.: salário que cai entre os dias 1 e 5, com padrão no dia 5), o usuário precisa criar a regra recorrente com um dia padrão e registrar o lançamento do mês inicial com sua data e status reais, mantendo a flexibilidade de ajustar cada mês individualmente.

## What Changes

- Adicionar suporte a receitas recorrentes (`income`) além de despesas recorrentes (`expense`) no modelo de recorrência, projeção mensal, resumo de fluxo de caixa e calendário financeiro.
- Adicionar opção "Repetir todo mês (recorrente)" no formulário de novo lançamento (`TransactionForm`), com campo de dia padrão do mês (pré-preenchido com o dia da data selecionada, editável).
- Ao criar um lançamento marcado como recorrente, criar a regra recorrente mensal e já registrar a transação vinculada do mês inicial com a data e o status informados no formulário, mantendo projeções futuras pelo dia padrão e permitindo ajustar a data real de cada mês separadamente.
- Atualizar a listagem/formulário de itens recorrentes para exibir e filtrar/diferenciar receitas e despesas recorrentes.

## Capabilities

### New Capabilities
<!-- Nenhuma nova capability separada; o comportamento estende as capabilities existentes. -->

### Modified Capabilities
- `cashflow-tracking`: Expandir recorrência mensal para suportar receitas e despesas (`income` e `expense`), permitir criação de item recorrente a partir do formulário de lançamento com geração da transação inicial vinculada, e somar receitas recorrentes nas entradas do resumo mensal.
- `financial-calendar`: Exibir receitas recorrentes projetadas/efetivadas no calendário mensal e nos filtros/detalhes diários junto às despesas recorrentes.

## Impact

- Banco de dados (`supabase/migrations/`): nova migration adicionando coluna `type` (`'income' | 'expense'`, default `'expense'`) em `public.recurring_expenses`.
- Domínio e queries (`src/lib/cashflow/`, `src/lib/calendar/`, `src/lib/dashboard/`): atualização de tipos, schemas Zod, `projectRecurringExpenses`, `computeMonthlySummary` e eventos do calendário.
- Server Actions e UI (`src/app/transacoes/`, `src/components/cashflow/`, `src/components/calendar/`): atualização de `createTransactionAction`, `TransactionForm`, `RecurringForm`, `RecurringList` e filtros do calendário.
