-- AssignMate: pelajar buang peranti lama sendiri (sekali setiap 30 hari)
-- Tampal semua di Supabase > SQL Editor, kemudian tekan Run. Selamat dijalankan lebih daripada sekali.
create table if not exists public.am_device_swaps (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text,
  label text,
  swapped_at timestamptz not null default now()
);
create index if not exists am_device_swaps_user on public.am_device_swaps (user_id, swapped_at desc);
alter table public.am_device_swaps enable row level security;
drop policy if exists "am_device_swaps read" on public.am_device_swaps;
create policy "am_device_swaps read" on public.am_device_swaps for select to authenticated
  using (user_id = auth.uid() or public.am_is_admin());
revoke all on public.am_device_swaps from anon, authenticated;
grant select on public.am_device_swaps to authenticated;

-- Pulangkan 'ok', 'wait' (belum cukup 30 hari) atau 'missing' (peranti sudah tiada).
create or replace function public.am_remove_device(p_device text) returns text
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); d public.am_devices%rowtype;
begin
  if uid is null then raise exception 'Belum log masuk'; end if;
  -- satu permintaan pada satu masa bagi setiap pengguna
  perform pg_advisory_xact_lock(hashtextextended('am_swap:' || uid::text, 0));
  select * into d from public.am_devices where user_id = uid and device_id = p_device;
  if not found then return 'missing'; end if;
  if not public.am_is_admin() and exists (
    select 1 from public.am_device_swaps where user_id = uid and swapped_at > now() - interval '30 days') then
    return 'wait';
  end if;
  delete from public.am_devices where user_id = uid and device_id = p_device;
  insert into public.am_device_swaps (user_id, kind, label) values (uid, d.kind, d.label);
  return 'ok';
end $$;
revoke all on function public.am_remove_device(text) from public, anon;
grant execute on function public.am_remove_device(text) to authenticated;
