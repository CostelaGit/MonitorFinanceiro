-- Add type ('income' | 'expense') to recurring_expenses so recurring income is supported alongside recurring expenses.
alter table public.recurring_expenses
  add column if not exists type text not null default 'expense'
  check (type in ('income', 'expense'));
