-- Pulse app schema (Supabase/Postgres)
-- Run this in the Supabase SQL editor (or via migrations) before using the app.

create extension if not exists pgcrypto;

-- Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  avatar_url text,
  currency text not null default 'USD',
  theme text not null default 'dark' check (theme in ('light', 'dark')),
  monthly_budget_limit numeric(12,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Transactions
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('income', 'expense')),
  amount numeric(12,2) not null check (amount >= 0),
  category text not null,
  description text not null default '',
  date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists transactions_user_id_date_idx on public.transactions (user_id, date desc);

-- Budgets (one per user per month)
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  month text not null, -- YYYY-MM
  total_limit numeric(12,2) not null default 0 check (total_limit >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, month)
);

create index if not exists budgets_user_id_month_idx on public.budgets (user_id, month desc);

-- Budget category limits
-- Column is named "limit" to match the app's types/queries (quoted because LIMIT is reserved).
create table if not exists public.budget_categories (
  id uuid primary key default gen_random_uuid(),
  budget_id uuid not null references public.budgets(id) on delete cascade,
  category text not null,
  "limit" numeric(12,2) not null default 0 check ("limit" >= 0),
  created_at timestamptz not null default now(),
  unique (budget_id, category)
);

create index if not exists budget_categories_budget_id_idx on public.budget_categories (budget_id);

-- Savings goals
create table if not exists public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  target_amount numeric(12,2) not null check (target_amount >= 0),
  current_amount numeric(12,2) not null default 0 check (current_amount >= 0),
  target_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists savings_goals_user_id_idx on public.savings_goals (user_id);

-- Savings contributions
create table if not exists public.savings_contributions (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.savings_goals(id) on delete cascade,
  amount numeric(12,2) not null check (amount >= 0),
  date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists savings_contributions_goal_id_idx on public.savings_contributions (goal_id);

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists transactions_set_updated_at on public.transactions;
create trigger transactions_set_updated_at before update on public.transactions
for each row execute function public.set_updated_at();

drop trigger if exists budgets_set_updated_at on public.budgets;
create trigger budgets_set_updated_at before update on public.budgets
for each row execute function public.set_updated_at();

drop trigger if exists savings_goals_set_updated_at on public.savings_goals;
create trigger savings_goals_set_updated_at before update on public.savings_goals
for each row execute function public.set_updated_at();

-- Create a profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.budget_categories enable row level security;
alter table public.savings_goals enable row level security;
alter table public.savings_contributions enable row level security;

-- Profiles policies
drop policy if exists "Profiles are viewable by owner" on public.profiles;
create policy "Profiles are viewable by owner" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "Profiles are insertable by owner" on public.profiles;
create policy "Profiles are insertable by owner" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "Profiles are updatable by owner" on public.profiles;
create policy "Profiles are updatable by owner" on public.profiles
  for update using (auth.uid() = id);

-- Transactions policies
drop policy if exists "Transactions are viewable by owner" on public.transactions;
create policy "Transactions are viewable by owner" on public.transactions
  for select using (auth.uid() = user_id);

drop policy if exists "Transactions are insertable by owner" on public.transactions;
create policy "Transactions are insertable by owner" on public.transactions
  for insert with check (auth.uid() = user_id);

drop policy if exists "Transactions are updatable by owner" on public.transactions;
create policy "Transactions are updatable by owner" on public.transactions
  for update using (auth.uid() = user_id);

drop policy if exists "Transactions are deletable by owner" on public.transactions;
create policy "Transactions are deletable by owner" on public.transactions
  for delete using (auth.uid() = user_id);

-- Budgets policies
drop policy if exists "Budgets are viewable by owner" on public.budgets;
create policy "Budgets are viewable by owner" on public.budgets
  for select using (auth.uid() = user_id);

drop policy if exists "Budgets are insertable by owner" on public.budgets;
create policy "Budgets are insertable by owner" on public.budgets
  for insert with check (auth.uid() = user_id);

drop policy if exists "Budgets are updatable by owner" on public.budgets;
create policy "Budgets are updatable by owner" on public.budgets
  for update using (auth.uid() = user_id);

drop policy if exists "Budgets are deletable by owner" on public.budgets;
create policy "Budgets are deletable by owner" on public.budgets
  for delete using (auth.uid() = user_id);

-- Budget categories policies (ownership via parent budget)
drop policy if exists "Budget categories are viewable by owner" on public.budget_categories;
create policy "Budget categories are viewable by owner" on public.budget_categories
  for select using (
    exists (
      select 1 from public.budgets b
      where b.id = budget_id and b.user_id = auth.uid()
    )
  );

drop policy if exists "Budget categories are insertable by owner" on public.budget_categories;
create policy "Budget categories are insertable by owner" on public.budget_categories
  for insert with check (
    exists (
      select 1 from public.budgets b
      where b.id = budget_id and b.user_id = auth.uid()
    )
  );

drop policy if exists "Budget categories are updatable by owner" on public.budget_categories;
create policy "Budget categories are updatable by owner" on public.budget_categories
  for update using (
    exists (
      select 1 from public.budgets b
      where b.id = budget_id and b.user_id = auth.uid()
    )
  );

drop policy if exists "Budget categories are deletable by owner" on public.budget_categories;
create policy "Budget categories are deletable by owner" on public.budget_categories
  for delete using (
    exists (
      select 1 from public.budgets b
      where b.id = budget_id and b.user_id = auth.uid()
    )
  );

-- Savings goals policies
drop policy if exists "Savings goals are viewable by owner" on public.savings_goals;
create policy "Savings goals are viewable by owner" on public.savings_goals
  for select using (auth.uid() = user_id);

drop policy if exists "Savings goals are insertable by owner" on public.savings_goals;
create policy "Savings goals are insertable by owner" on public.savings_goals
  for insert with check (auth.uid() = user_id);

drop policy if exists "Savings goals are updatable by owner" on public.savings_goals;
create policy "Savings goals are updatable by owner" on public.savings_goals
  for update using (auth.uid() = user_id);

drop policy if exists "Savings goals are deletable by owner" on public.savings_goals;
create policy "Savings goals are deletable by owner" on public.savings_goals
  for delete using (auth.uid() = user_id);

-- Savings contributions policies (ownership via parent goal)
drop policy if exists "Savings contributions are viewable by owner" on public.savings_contributions;
create policy "Savings contributions are viewable by owner" on public.savings_contributions
  for select using (
    exists (
      select 1 from public.savings_goals g
      where g.id = goal_id and g.user_id = auth.uid()
    )
  );

drop policy if exists "Savings contributions are insertable by owner" on public.savings_contributions;
create policy "Savings contributions are insertable by owner" on public.savings_contributions
  for insert with check (
    exists (
      select 1 from public.savings_goals g
      where g.id = goal_id and g.user_id = auth.uid()
    )
  );

drop policy if exists "Savings contributions are updatable by owner" on public.savings_contributions;
create policy "Savings contributions are updatable by owner" on public.savings_contributions
  for update using (
    exists (
      select 1 from public.savings_goals g
      where g.id = goal_id and g.user_id = auth.uid()
    )
  );

drop policy if exists "Savings contributions are deletable by owner" on public.savings_contributions;
create policy "Savings contributions are deletable by owner" on public.savings_contributions
  for delete using (
    exists (
      select 1 from public.savings_goals g
      where g.id = goal_id and g.user_id = auth.uid()
    )
  );
