-- ============================================================================
-- AI 东方智慧决策系统 (V2) — Supabase 安全重建脚本（保留所有现有会员账号密码）
--
-- 说明：
-- 1. 绝对不触碰 auth.users / auth.identities，原有会员的 ID、邮箱、加密密码 100% 保留。
-- 2. 清理旧版 public 业务表（报告、旧点数、旧订单、旧档案等）。
-- 3. 建立全新 V2 表结构、RLS 行级权限、不可变钱包账本、防并发原子提现函数。
-- 4. 自动从 auth.users 回填所有老会员到新的 public.profiles 与 public.wallet_accounts。
-- ============================================================================

create extension if not exists pgcrypto;

-- Step 1: 清理旧版 public 业务表（不影响 auth.users 登录账号密码）
drop table if exists public.reports cascade;
drop table if exists public.credit_transactions cascade;
drop table if exists public.payment_transactions cascade;
drop table if exists public.payment_orders cascade;
drop table if exists public.accounting_journal_lines cascade;
drop table if exists public.accounting_journals cascade;
drop table if exists public.accounting_audit_logs cascade;
drop table if exists public.accounting_sync_batches cascade;
drop table if exists public.accounting_accounts cascade;
drop table if exists public.annual_pool_allocations cascade;
drop table if exists public.annual_pool_periods cascade;
drop table if exists public.tier_upgrade_logs cascade;
drop table if exists public.payout_requests cascade;
drop table if exists public.commission_ledger cascade;
drop table if exists public.commission_entries cascade;
drop table if exists public.withdrawal_requests cascade;
drop table if exists public.ledger_entries cascade;
drop table if exists public.wallet_accounts cascade;
drop table if exists public.course_enrollments cascade;
drop table if exists public.order_items cascade;
drop table if exists public.orders cascade;
drop table if exists public.catalog_items cascade;
drop table if exists public.daily_checkins cascade;
drop table if exists public.wishes cascade;
drop table if exists public.audit_logs cascade;
drop table if exists public.system_settings cascade;
drop table if exists public.profiles cascade;

-- Step 2: 建立全新 V2 数据表
create table public.profiles (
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

create index idx_profiles_sponsor on public.profiles(sponsor_id);
create index idx_profiles_referral on public.profiles(referral_code);

create table public.catalog_items (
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

create table public.orders (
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

create table public.order_items (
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

create table public.wallet_accounts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  available_sen bigint not null default 0 check (available_sen >= 0),
  pending_sen bigint not null default 0 check (pending_sen >= 0),
  reserved_sen bigint not null default 0 check (reserved_sen >= 0),
  total_withdrawn_sen bigint not null default 0 check (total_withdrawn_sen >= 0),
  updated_at timestamptz not null default now()
);

create table public.ledger_entries (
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

create index idx_ledger_user_created on public.ledger_entries(user_id, created_at desc);

create table public.commission_entries (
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

create table public.withdrawal_requests (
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

create table public.course_enrollments (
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

create table public.daily_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  checkin_date date not null,
  points_awarded integer not null default 20,
  created_at timestamptz not null default now(),
  unique (user_id, checkin_date)
);

create table public.wishes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Step 3: 原子防并发提现函数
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

-- Step 4: 从 auth.users 自动无损回填所有现有老会员（保留原 UUID、邮箱、密码）
insert into public.profiles (id, member_no, full_name, display_name, email, referral_code, system_role)
select
  u.id,
  'M' || lpad((10000 + row_number() over (order by u.created_at))::text, 5, '0'),
  coalesce(nullif(u.raw_user_meta_data->>'full_name', ''), split_part(coalesce(u.email, 'member'), '@', 1)),
  coalesce(nullif(u.raw_user_meta_data->>'full_name', ''), split_part(coalesce(u.email, 'member'), '@', 1)),
  coalesce(u.email, ''),
  'YX' || upper(substr(replace(u.id::text, '-', ''), 1, 6)),
  case
    when lower(coalesce(u.email, '')) in ('ronfatt@gmail.com', 'charles.leongch@gmail.com', 'calven1313@gmail.com')
      then 'SUPER_ADMIN'
    else 'MEMBER'
  end
from auth.users u
on conflict (id) do nothing;

insert into public.wallet_accounts (user_id)
select id from public.profiles
on conflict (user_id) do nothing;

-- Step 5: 新注册自动初始化 profile & wallet 触发器
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
as $$
declare
  v_name text;
begin
  v_name := coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(coalesce(new.email, 'member'), '@', 1));
  insert into public.profiles (id, member_no, full_name, display_name, email, referral_code)
  values (
    new.id,
    'M' || floor(100000 + random() * 899999)::text,
    v_name,
    v_name,
    coalesce(new.email, ''),
    'YX' || upper(substr(replace(new.id::text, '-', ''), 1, 6))
  ) on conflict (id) do nothing;

  insert into public.wallet_accounts (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

-- Step 6: 启用行级安全策略（RLS）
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

create policy "Members read own profile" on public.profiles for select using (auth.uid() = id);
create policy "Public reads active catalog" on public.catalog_items for select using (is_active = true);
create policy "Members read own orders" on public.orders for select using (auth.uid() = user_id);
create policy "Members read own wallet" on public.wallet_accounts for select using (auth.uid() = user_id);
create policy "Members read own ledger" on public.ledger_entries for select using (auth.uid() = user_id);
create policy "Members read own commissions" on public.commission_entries for select using (auth.uid() = beneficiary_id);
create policy "Members read own withdrawals" on public.withdrawal_requests for select using (auth.uid() = user_id);
create policy "Members read own enrollments" on public.course_enrollments for select using (auth.uid() = user_id);
create policy "Members manage own wishes" on public.wishes for all using (auth.uid() = user_id);

-- ============================================================================
-- Step 7: V2 全局制度参数、年度 5% 分红池表与 P1/P2 代理配套初始化
-- ============================================================================
create table if not exists public.system_settings (
  id integer primary key default 1 check (id = 1),
  cooling_off_days integer not null default 14,
  p3_window_days integer not null default 180,
  p3_threshold_sen integer not null default 980000,
  pool_min_volume_sen integer not null default 6000000,
  pool_total_bps integer not null default 500,
  pool_contribution_bps integer not null default 400,
  pool_equal_bps integer not null default 100,
  peer_pool_cap_bps integer not null default 200,
  p2_peer_bps integer not null default 100,
  p1_peer_bps integer not null default 200,
  updated_at timestamptz not null default now()
);
insert into public.system_settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.annual_pool_periods (
  id uuid primary key default gen_random_uuid(),
  year integer not null unique,
  net_revenue_sen bigint not null default 0,
  pool_5pct_sen bigint not null default 0,
  contribution_4pct_sen bigint not null default 0,
  equal_1pct_sen bigint not null default 0,
  qualified_member_count integer not null default 0,
  status text not null default 'open' check (status in ('open', 'calculated', 'approved', 'paid')),
  created_at timestamptz not null default now()
);

create table if not exists public.annual_pool_allocations (
  id uuid primary key default gen_random_uuid(),
  period_id uuid not null references public.annual_pool_periods(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  agent_tier text not null check (agent_tier in ('p2_20000', 'p1_50000')),
  qualified_volume_sen bigint not null default 0,
  contribution_ratio numeric(12, 8) not null default 0,
  share_4pct_sen bigint not null default 0,
  share_1pct_sen bigint not null default 0,
  total_payout_sen bigint not null default 0,
  created_at timestamptz not null default now(),
  unique (period_id, user_id)
);

-- Seed Official V2 Bulk Packages (P1 RM 50,000 & P2 RM 20,000 — initial package excluded from 60k pool)
insert into public.catalog_items (
  slug, sku, title, item_type, category, price_sen, member_price_sen, commission_base_sen,
  is_commissionable, counts_toward_pool, counts_toward_p3_upgrade, is_initial_package, grants_agent_tier, stock_qty
) values
  ('package-p1-50000', 'PKG-P1-50K', '易玺尊享总代批发配套 · IMPERIAL SEAL (RM 50,000)', 'package', 'bulk_package', 5000000, 5000000, 5000000, true, false, false, true, 'p1_50000', 999),
  ('package-p2-20000', 'PKG-P2-20K', '金印合伙人批发配套 · GOLD SEAL (RM 20,000)', 'package', 'bulk_package', 2000000, 2000000, 2000000, true, false, false, true, 'p2_20000', 999)
on conflict (slug) do nothing;
