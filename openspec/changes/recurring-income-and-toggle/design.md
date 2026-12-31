# Design

## Context

See `proposal.md` for motivation and scope. Currently, `public.recurring_expenses` in `supabase/migrations/20261230200000_init_schema.sql` has no `type` column, and `projectRecurringExpenses` / `computeMonthlySummary` in `src/lib/cashflow/projection.ts` treat all recurring rows as `expense`. Meanwhile, `transactions.recurring_expense_id` already supports per-month overrides: when a transaction in a given month references a recurring rule, `projectRecurringExpenses` uses that transaction's `occurred_on`, `amount_cents`, and `status` instead of the rule's projected `due_day`.

## Goals / Non-Goals

**Goals:**
- Support both `income` and `expense` in recurring rules, monthly projections, summary totals, and calendar events without breaking existing recurring expense records.
- Allow creating a recurring rule + initial linked transaction in one step from `TransactionForm`, with an editable default `due_day` independent of the initial month's `occurred_on`.
- Preserve per-month date flexibility so changing one month's settled/pending transaction date (e.g., day 3 instead of day 5) does not alter future months' default projection.

**Non-Goals:**
- Arbitrary recurrence frequencies (weekly, biweekly, yearly, custom cron) — monthly recurrence only.
- Renaming the `public.recurring_expenses` database table (keeping the table name avoids breaking existing migrations/queries; adding `type` is backward-compatible).

## Decisions

1. **Add `type` column to `public.recurring_expenses` instead of creating a new table**
   - Rationale: The schema, RLS policies, indexes, and `transactions.recurring_expense_id` FK already exist and work identically for income and expenses. Adding `type text not null default 'expense' check (type in ('income', 'expense'))` keeps existing data valid and avoids duplicating projection logic.
   - Alternative considered: Creating a separate `recurring_incomes` table. Rejected because it duplicates RLS, queries, and projection code.

2. **Match linked transactions by `recurring_expense_id` and `recurring.type`**
   - Rationale: In `projectRecurringExpenses`, instead of filtering `transaction.type === "expense"`, match `transaction.type === recurring.type` (or any transaction linked to `recurring.id` in that month). `computeMonthlySummary` then splits projected/linked recurring items by `recurring.type` into `incomeTotal` vs `expenseTotal`.

3. **Inline recurrence toggle in `TransactionForm` creates rule + initial transaction**
   - Rationale: When "Repetir todo mês" is checked on a new transaction, `createTransactionAction` inserts into `recurring_expenses` first (using `type`, `description`, `amount`, `category_id`, `start_date = occurredOn`, `due_day = dueDay`), then inserts the initial `transactions` row with `recurring_expense_id` set to the new rule ID and the user's chosen `occurredOn` and `status`.
   - Trade-off: Two sequential inserts in Supabase PostgREST (if the second insert fails, we should delete the created recurring rule or surface an error clearly).

## Risks / Trade-offs

- **Partial failure on dual insert (`recurring_expenses` + `transactions`)** -> If the `transactions` insert fails after creating the `recurring_expenses` row, roll back by deleting the newly created `recurring_expenses` row before returning the error.
- **Terminology in UI** -> Labels like "Despesas recorrentes" in `/transacoes` and `/calendario` must be updated to "Recorrentes" / "Receitas e despesas recorrentes" so users aren't confused when managing recurring income.

## Migration Plan

1. Add a new Supabase migration (`ALTER TABLE public.recurring_expenses ADD COLUMN type text NOT NULL DEFAULT 'expense' CHECK (type IN ('income', 'expense'))`).
2. Existing rows automatically receive `type = 'expense'`; rollback is `ALTER TABLE public.recurring_expenses DROP COLUMN type`.
