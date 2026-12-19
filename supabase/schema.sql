-- ============ AssignMate: jadual & keselamatan ============
-- Jalankan sekali di Supabase → SQL Editor → Run.

-- 1. Admin
create table if not exists public.am_admins (email text primary key);
alter table public.am_admins enable row level security;
insert into public.am_admins (email) values ('farizunnaim@gmail.com') on conflict do nothing;

create or replace function public.am_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.am_admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

-- 2. Profil pengguna
create table if not exists public.am_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  referral text,
  status text not null default 'pending' check (status in ('pending','active','rejected')),
  created_at timestamptz not null default now()
);
alter table public.am_profiles enable row level security;
drop policy if exists "am_profiles read" on public.am_profiles;
drop policy if exists "am_profiles insert" on public.am_profiles;
drop policy if exists "am_profiles update" on public.am_profiles;
create policy "am_profiles read" on public.am_profiles for select to authenticated using (id = auth.uid() or public.am_is_admin());
create policy "am_profiles insert" on public.am_profiles for insert to authenticated with check (id = auth.uid());
create policy "am_profiles update" on public.am_profiles for update to authenticated using (id = auth.uid());
revoke insert, update, delete on public.am_profiles from anon, authenticated;
grant insert (id, email, full_name, phone, referral) on public.am_profiles to authenticated;
grant update (full_name, phone) on public.am_profiles to authenticated;

-- 3. Bayaran
create table if not exists public.am_payments (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  receipt_path text not null,
  amount numeric(10,2) not null default 10.00,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
alter table public.am_payments enable row level security;
drop policy if exists "am_payments read" on public.am_payments;
drop policy if exists "am_payments insert" on public.am_payments;
create policy "am_payments read" on public.am_payments for select to authenticated using (user_id = auth.uid() or public.am_is_admin());
create policy "am_payments insert" on public.am_payments for insert to authenticated with check (user_id = auth.uid());
revoke insert, update, delete on public.am_payments from anon, authenticated;
grant insert (receipt_path) on public.am_payments to authenticated;

-- Admin sahkan / tolak bayaran
create or replace function public.am_review_payment(p_id bigint, p_approve boolean) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if not public.am_is_admin() then raise exception 'Bukan admin'; end if;
  update public.am_payments
     set status = case when p_approve then 'approved' else 'rejected' end, reviewed_at = now()
   where id = p_id returning user_id into uid;
  if uid is null then raise exception 'Bayaran tidak dijumpai'; end if;
  if p_approve then
    update public.am_profiles set status = 'active' where id = uid;
    -- tutup resit pendua yang masih menunggu
    update public.am_payments set status = 'rejected', reviewed_at = now()
     where user_id = uid and status = 'pending' and id <> p_id;
  elsif not exists (select 1 from public.am_payments where user_id = uid and status = 'approved') then
    update public.am_profiles set status = 'rejected' where id = uid;
  end if;
end $$;
revoke all on function public.am_review_payment(bigint, boolean) from public, anon;
grant execute on function public.am_review_payment(bigint, boolean) to authenticated;

-- 4. Dokumen pengguna
create table if not exists public.am_documents (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null,
  title text,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.am_documents enable row level security;
drop policy if exists "am_documents own" on public.am_documents;
create policy "am_documents own" on public.am_documents for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 5. Simpanan resit (peribadi)
insert into storage.buckets (id, name, public) values ('am-receipts', 'am-receipts', false)
on conflict (id) do nothing;
drop policy if exists "am receipts upload" on storage.objects;
drop policy if exists "am receipts read" on storage.objects;
create policy "am receipts upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'am-receipts' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "am receipts read" on storage.objects for select to authenticated
  using (bucket_id = 'am-receipts' and ((storage.foldername(name))[1] = auth.uid()::text or public.am_is_admin()));

-- 6. Kebenaran Data API (projek Supabase baharu tidak memberi kebenaran secara automatik)
grant select on public.am_profiles to authenticated;
grant select on public.am_payments to authenticated;
grant select, insert, update, delete on public.am_documents to authenticated;

-- AssignMate: had peranti (1 komputer + 1 telefon setiap pengguna)
create table if not exists public.am_devices (
  user_id uuid not null references auth.users(id) on delete cascade,
  device_id text not null,
  kind text not null check (kind in ('komputer','telefon')),
  label text,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  primary key (user_id, device_id)
);
alter table public.am_devices enable row level security;
drop policy if exists "am_devices read" on public.am_devices;
create policy "am_devices read" on public.am_devices for select to authenticated
  using (user_id = auth.uid() or public.am_is_admin());
revoke insert, update, delete on public.am_devices from anon, authenticated;
grant select on public.am_devices to authenticated;

-- Daftar peranti semasa log masuk. Pulangkan 'ok' atau 'limit'.
create or replace function public.am_register_device(p_device text, p_kind text, p_label text) returns text
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Belum log masuk'; end if;
  if p_kind not in ('komputer','telefon') then p_kind := 'komputer'; end if;
  if exists (select 1 from public.am_devices where user_id = uid and device_id = p_device) then
    update public.am_devices set last_seen = now(), label = left(p_label, 80) where user_id = uid and device_id = p_device;
    return 'ok';
  end if;
  if not public.am_is_admin() and exists (select 1 from public.am_devices where user_id = uid and kind = p_kind) then
    return 'limit';
  end if;
  insert into public.am_devices (user_id, device_id, kind, label) values (uid, left(p_device, 64), p_kind, left(p_label, 80));
  return 'ok';
end $$;
revoke all on function public.am_register_device(text, text, text) from public, anon;
grant execute on function public.am_register_device(text, text, text) to authenticated;

-- Admin: reset peranti seorang pengguna
create or replace function public.am_reset_devices(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.am_is_admin() then raise exception 'Bukan admin'; end if;
  delete from public.am_devices where user_id = p_user;
end $$;
revoke all on function public.am_reset_devices(uuid) from public, anon;
grant execute on function public.am_reset_devices(uuid) to authenticated;
