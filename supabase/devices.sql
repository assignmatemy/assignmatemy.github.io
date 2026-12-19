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
