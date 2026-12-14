-- ============================================================================
-- FUJING 2.0 (福境) — Production Supabase PostgreSQL Schema
-- Security: Strict RLS, Append-Only Wallet Ledger, Atomic Withdrawal FOR UPDATE
-- Money: Integer sen (1 MYR = 100 sen), Timestamps: UTC
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Members & Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  member_no text not null unique,
  full_name text not null,
  display_name text not null,
  email text not null,
  phone text,
  membership_tier text not null default 'FREE' check (membership_tier in ('FREE', 'VIP', 'PREMIUM')),
  agent_tier text not null default 'member' check (agent_tier in ('member', 'p3_9800', 'p2_20000', 'p1_50000')),
  promoter_active boolean not null default false,
  system_role text not null default 'MEMBER' check (system_role in ('MEMBER', 'STAFF', 'FINANCE', 'ADMIN', 'SUPER_ADMIN')),
  referral_code text not null unique,
  sponsor_id uuid references public.profiles(id) on delete set null,
  birth_date date,
  birth_time time,
  birth_place text,
  points_balance integer not null default 0 check (points_balance >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (sponsor_id is null or sponsor_id <> id)
);

create index if not exists idx_profiles_sponsor on public.profiles(sponsor_id);
create index if not exists idx_profiles_referral on public.profiles(referral_code);

-- 2. Unified Catalog (Products, Courses, Packages) with independent switches
create table if not exists public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sku text unique,
  title text not null,
  item_type text not null check (item_type in ('product', 'course', 'package')),
  category text not null,
  price_sen integer not null check (price_sen > 0),
  member_price_sen integer not null check (member_price_sen > 0),
  commission_base_sen integer not null check (commission_base_sen >= 0),
  is_commissionable boolean not null default true,
  counts_toward_pool boolean not null default true,
  counts_toward_p3_upgrade boolean not null default true,
  is_initial_package boolean not null default false,
  grants_agent_tier text check (grants_agent_tier in ('p3_9800', 'p2_20000', 'p1_50000')),
  stock_qty integer not null default 0 check (stock_qty >= 0),
  metadata jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Orders & Order Items (Idempotent Payment Settlement)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'Pending Payment'
    check (status in ('Pending Payment', 'Paid', 'Processing', 'Shipped', 'Delivered', 'Completed', 'Cancelled', 'Refund Requested', 'Refunded')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'pending', 'paid', 'failed', 'refunded')),
  payment_method text,
  gateway_tx_id text unique,
  subtotal_sen integer not null check (subtotal_sen >= 0),
  discount_sen integer not null default 0 check (discount_sen >= 0),
  shipping_sen integer not null default 0 check (shipping_sen >= 0),
  net_amount_sen integer not null check (net_amount_sen >= 0),
  total_sen integer not null check (total_sen >= 0),
  shipping_address jsonb not null default '{}'::jsonb,
  tracking_no text,
  paid_at timestamptz,
  refunded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  catalog_item_id uuid references public.catalog_items(id) on delete set null,
  item_title text not null,
  item_type text not null,
  spec text,
  quantity integer not null check (quantity > 0),
  unit_price_sen integer not null check (unit_price_sen > 0),
  subtotal_sen integer not null check (subtotal_sen > 0),
  commission_base_sen integer not null default 0,
  is_commissionable boolean not null default true,
  counts_toward_pool boolean not null default true,
  counts_toward_p3_upgrade boolean not null default true,
  is_initial_package boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Wallet Accounts & Immutable Append-Only Ledger
create table if not exists public.wallet_accounts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  available_sen bigint not null default 0 check (available_sen >= 0),
  pending_sen bigint not null default 0 check (pending_sen >= 0),
  reserved_sen bigint not null default 0 check (reserved_sen >= 0),
  total_withdrawn_sen bigint not null default 0 check (total_withdrawn_sen >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  tx_no text not null unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  entry_type text not null check (entry_type in ('INCOME', 'WITHDRAWAL_RESERVE', 'WITHDRAWAL_COMPLETE', 'WITHDRAWAL_RELEASE', 'REFUND_CLAWBACK', 'ADJUSTMENT')),
  amount_sen bigint not null,
  balance_after_sen bigint not null check (balance_after_sen >= 0),
  reference_type text,
  reference_id uuid,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_ledger_user_created on public.ledger_entries(user_id, created_at desc);

-- 5. Commission Ledger (Idempotent per Order + Beneficiary + Type)
create table if not exists public.commission_entries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  beneficiary_id uuid not null references public.profiles(id) on delete cascade,
  source_user_id uuid not null references public.profiles(id) on delete cascade,
  commission_type text not null check (commission_type in ('direct', 'override', 'self_rebate', 'peer_bonus')),
  plan_version text not null default 'V2-2026',
  rate_bps integer not null check (rate_bps > 0 and rate_bps <= 2000),
  base_sen bigint not null check (base_sen >= 0),
  amount_sen bigint not null check (amount_sen >= 0),
  status text not null default 'PENDING' check (status in ('PENDING', 'APPROVED', 'SETTLED', 'REVERSED', 'CANCELLED')),
  unlock_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (order_id, beneficiary_id, commission_type)
);

-- 6. Withdrawal Requests & Atomic Row-Locked RPC
create table if not exists public.withdrawal_requests (
  id uuid primary key default gen_random_uuid(),
  request_no text not null unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount_sen bigint not null check (amount_sen > 0),
  fee_sen bigint not null default 0 check (fee_sen >= 0),
  net_amount_sen bigint not null check (net_amount_sen >= 0),
  bank_snapshot jsonb not null,
  status text not null default 'Pending'
    check (status in ('Pending', 'Under Review', 'Processing', 'Completed', 'Rejected', 'Cancelled')),
  processed_by uuid references public.profiles(id) on delete set null,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Atomic Concurrency-Safe Withdrawal Function (Prevents Double-Spend)
create or replace function public.request_withdrawal_atomic(
  p_user_id uuid,
  p_amount_sen bigint,
  p_fee_sen bigint,
  p_bank_snapshot jsonb,
  p_note text default null
) returns uuid
language plpgsql
security definer
as $$
declare
  v_available bigint;
  v_req_id uuid;
  v_req_no text;
  v_next_available bigint;
begin
  if p_amount_sen <= 0 then
    raise exception 'Invalid withdrawal amount';
  end if;

  -- Lock wallet row exclusively for this transaction
  select available_sen into v_available
  from public.wallet_accounts
  where user_id = p_user_id
  for update;

  if v_available is null or v_available < p_amount_sen then
    raise exception 'Insufficient available balance';
  end if;

  v_next_available := v_available - p_amount_sen;
  v_req_no := 'WD-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(gen_random_uuid()::text, 1, 6));

  update public.wallet_accounts
  set available_sen = v_next_available,
      reserved_sen = reserved_sen + p_amount_sen,
      updated_at = now()
  where user_id = p_user_id;

  insert into public.withdrawal_requests (
    request_no, user_id, amount_sen, fee_sen, net_amount_sen, bank_snapshot, status, note
  ) values (
    v_req_no, p_user_id, p_amount_sen, p_fee_sen, greatest(0, p_amount_sen - p_fee_sen), p_bank_snapshot, 'Pending', p_note
  ) returning id into v_req_id;

  insert into public.ledger_entries (
    tx_no, user_id, entry_type, amount_sen, balance_after_sen, reference_type, reference_id, note
  ) values (
    'WL-' || v_req_no, p_user_id, 'WITHDRAWAL_RESERVE', -p_amount_sen, v_next_available, 'withdrawal', v_req_id, '提现申请冻结余额'
  );

  return v_req_id;
end;
$$;

-- 7. Course Enrollments, Consultations, Check-ins, Wishes, Notifications, Audit Logs
create table if not exists public.course_enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  catalog_item_id uuid not null references public.catalog_items(id) on delete cascade,
  ticket_no text not null unique,
  attendee_name text not null,
  attendee_phone text,
  progress_pct integer not null default 0 check (progress_pct between 0 and 100),
  status text not null default 'confirmed',
  created_at timestamptz not null default now()
);

create table if not exists public.daily_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  checkin_date date not null,
  points_awarded integer not null default 20,
  created_at timestamptz not null default now(),
  unique (user_id, checkin_date)
);

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security across all user tables
alter table public.profiles enable row level security;
alter table public.catalog_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.wallet_accounts enable row level security;
alter table public.ledger_entries enable row level security;
alter table public.commission_entries enable row level security;
alter table public.withdrawal_requests enable row level security;
alter table public.course_enrollments enable row level security;
alter table public.daily_checkins enable row level security;
alter table public.wishes enable row level security;
alter table public.audit_logs enable row level security;

-- Least-Privilege Member Policies (Balances/Commissions are READ-ONLY to authenticated users)
create policy "Members read own profile" on public.profiles for select using (auth.uid() = id);
create policy "Public reads active catalog" on public.catalog_items for select using (is_active = true);
create policy "Members read own orders" on public.orders for select using (auth.uid() = user_id);
create policy "Members read own wallet" on public.wallet_accounts for select using (auth.uid() = user_id);
create policy "Members read own ledger" on public.ledger_entries for select using (auth.uid() = user_id);
create policy "Members read own commissions" on public.commission_entries for select using (auth.uid() = beneficiary_id);
create policy "Members read own withdrawals" on public.withdrawal_requests for select using (auth.uid() = user_id);
create policy "Members read own enrollments" on public.course_enrollments for select using (auth.uid() = user_id);
create policy "Members manage own wishes" on public.wishes for all using (auth.uid() = user_id);
