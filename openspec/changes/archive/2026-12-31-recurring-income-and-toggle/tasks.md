# Tasks

## 1. Database & Domain Model

- [x] 1.1 Create a Supabase migration in `supabase/migrations/` adding `type text not null default 'expense' check (type in ('income', 'expense'))` to `public.recurring_expenses` and verify SQL syntax/migration applies cleanly.
- [x] 1.2 Update `RecurringExpenseRecord` in `src/lib/cashflow/types.ts` and `recurringExpenseSchema` / `transactionSchema` in `src/lib/cashflow/schemas.ts` (including `type` on recurring items and optional recurrence fields `isRecurring` / `dueDay` on transaction creation) and verify unit tests in `src/lib/cashflow/schemas.test.ts` pass via `npm test`.

## 2. Cashflow Projection & Calendar Logic

- [x] 2.1 Update `projectRecurringExpenses` and `computeMonthlySummary` in `src/lib/cashflow/projection.ts` so recurring `income` items are projected and summed into `incomeTotal` (while `expense` items remain in `expenseTotal`), and verify new/updated unit tests in `src/lib/cashflow/projection.test.ts` pass via `npm test`.
- [x] 2.2 Update calendar event generation and filtering in `src/lib/calendar/events.ts` and `src/components/calendar/calendar-view.tsx` so recurring `income` items appear as inflow events on their projected or recorded dates, and verify unit tests in `src/lib/calendar/events.test.ts` pass via `npm test`.

## 3. Server Actions & UI

- [x] 3.1 Update `createTransactionAction` (and `createRecurringExpenseAction` / `updateRecurringExpenseAction`) in `src/app/transacoes/actions.ts` to persist `type` on `recurring_expenses` and, when creating a recurring transaction, insert the recurring rule + initial linked `transactions` row (with rollback of the recurring rule if the transaction insert fails), verifying via `npm run build` and `npm run lint`.
- [x] 3.2 Update `src/components/cashflow/transaction-form.tsx` to include a "Repetir todo mês (recorrente)" toggle and an editable "Dia padrão do mês" field (pre-filled from the chosen date), and update `src/components/cashflow/recurring-form.tsx` and `src/components/cashflow/recurring-list.tsx` to support both `income` and `expense` types, verifying the full suite with `npm test`, `npm run lint`, and `npm run build`.
