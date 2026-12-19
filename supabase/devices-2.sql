-- AssignMate: had peranti = mana-mana 2 peranti setiap pengguna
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
  if not public.am_is_admin() and (select count(*) from public.am_devices where user_id = uid) >= 2 then
    return 'limit';
  end if;
  insert into public.am_devices (user_id, device_id, kind, label) values (uid, left(p_device, 64), p_kind, left(p_label, 80));
  return 'ok';
end $$;
