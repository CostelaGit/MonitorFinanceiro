-- Initial schema for MonitorFinanceiro
-- Monetary values are stored in integer cents (bigint) to avoid floating-point rounding issues.
-- All tables enforce Row Level Security (RLS) scoped strictly to auth.uid().

-- Helper trigger function for updated_at columns
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. categories
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0),
  kind text not null check (kind in ('income', 'expense', 'debt')),
  color text not null default '#0f766e',
  created_at timestamptz not null default now()
);

create index idx_categories_user_id on public.categories (user_id);

alter table public.categories enable row level security;

create policy "categories_select_own"
  on public.categories for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "categories_insert_own"
  on public.categories for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "categories_update_own"
  on public.categories for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "categories_delete_own"
  on public.categories for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 2. recurring_expenses (created before transactions so FK can reference it)
create table public.recurring_expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  description text not null check (char_length(trim(description)) > 0),
  amount_cents bigint not null check (amount_cents > 0),
  due_day smallint not null check (due_day between 1 and 31),
  is_active boolean not null default true,
  start_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_recurring_expenses_user_id on public.recurring_expenses (user_id);
create index idx_recurring_expenses_category_id on public.recurring_expenses (category_id);

create trigger trg_recurring_expenses_updated_at
  before update on public.recurring_expenses
  for each row execute function public.set_updated_at();

alter table public.recurring_expenses enable row level security;

create policy "recurring_expenses_select_own"
  on public.recurring_expenses for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "recurring_expenses_insert_own"
  on public.recurring_expenses for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "recurring_expenses_update_own"
  on public.recurring_expenses for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "recurring_expenses_delete_own"
  on public.recurring_expenses for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 3. transactions
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  type text not null check (type in ('income', 'expense')),
  description text not null check (char_length(trim(description)) > 0),
  amount_cents bigint not null check (amount_cents > 0),
  occurred_on date not null,
  status text not null default 'pending' check (status in ('pending', 'settled')),
  recurring_expense_id uuid references public.recurring_expenses (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_transactions_user_occurred on public.transactions (user_id, occurred_on desc);
create index idx_transactions_category_id on public.transactions (category_id);
create index idx_transactions_recurring_id on public.transactions (recurring_expense_id);

create trigger trg_transactions_updated_at
  before update on public.transactions
  for each row execute function public.set_updated_at();

alter table public.transactions enable row level security;

create policy "transactions_select_own"
  on public.transactions for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "transactions_insert_own"
  on public.transactions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "transactions_update_own"
  on public.transactions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "transactions_delete_own"
  on public.transactions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 4. debts
create table public.debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  name text not null check (char_length(trim(name)) > 0),
  installment_amount_cents bigint not null check (installment_amount_cents > 0),
  total_installments integer not null check (total_installments between 1 and 480),
  first_due_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_debts_user_id on public.debts (user_id);
create index idx_debts_category_id on public.debts (category_id);

create trigger trg_debts_updated_at
  before update on public.debts
  for each row execute function public.set_updated_at();

alter table public.debts enable row level security;

create policy "debts_select_own"
  on public.debts for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "debts_insert_own"
  on public.debts for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "debts_update_own"
  on public.debts for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "debts_delete_own"
  on public.debts for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 5. debt_installments
create table public.debt_installments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  debt_id uuid not null references public.debts (id) on delete cascade,
  installment_number integer not null check (installment_number >= 1),
  due_date date not null,
  amount_cents bigint not null check (amount_cents > 0),
  status text not null default 'pending' check (status in ('pending', 'paid')),
  paid_at timestamptz,
  constraint uq_debt_installment_number unique (debt_id, installment_number)
);

create index idx_debt_installments_user_due on public.debt_installments (user_id, due_date asc);
create index idx_debt_installments_debt_id on public.debt_installments (debt_id);

alter table public.debt_installments enable row level security;

create policy "debt_installments_select_own"
  on public.debt_installments for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "debt_installments_insert_own"
  on public.debt_installments for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "debt_installments_update_own"
  on public.debt_installments for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "debt_installments_delete_own"
  on public.debt_installments for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 6. assets
create table public.assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0),
  asset_class text not null check (
    asset_class in (
      'fixed_income',
      'stocks',
      'funds',
      'crypto',
      'cash',
      'real_estate',
      'other'
    )
  ),
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_assets_user_id on public.assets (user_id);

create trigger trg_assets_updated_at
  before update on public.assets
  for each row execute function public.set_updated_at();

alter table public.assets enable row level security;

create policy "assets_select_own"
  on public.assets for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "assets_insert_own"
  on public.assets for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "assets_update_own"
  on public.assets for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "assets_delete_own"
  on public.assets for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 7. asset_snapshots
create table public.asset_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  asset_id uuid not null references public.assets (id) on delete cascade,
  recorded_on date not null,
  balance_cents bigint not null check (balance_cents >= 0),
  contribution_cents bigint not null default 0 check (contribution_cents >= 0),
  created_at timestamptz not null default now(),
  constraint uq_asset_snapshot_date unique (asset_id, recorded_on)
);

create index idx_asset_snapshots_user_recorded on public.asset_snapshots (user_id, recorded_on asc);
create index idx_asset_snapshots_asset_id on public.asset_snapshots (asset_id);

alter table public.asset_snapshots enable row level security;

create policy "asset_snapshots_select_own"
  on public.asset_snapshots for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "asset_snapshots_insert_own"
  on public.asset_snapshots for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "asset_snapshots_update_own"
  on public.asset_snapshots for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "asset_snapshots_delete_own"
  on public.asset_snapshots for delete
  to authenticated
  using ((select auth.uid()) = user_id);
