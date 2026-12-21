-- AssignMate: admin boleh set kata laluan sementara untuk pengguna yang terlupa.
-- Jalankan sekali dalam Supabase > SQL Editor > New query > Run.
-- Selamat: hanya admin (am_is_admin) boleh guna; kata laluan disimpan dalam bentuk hash (bcrypt);
-- semua sesi lama pengguna itu dilog keluar.

create extension if not exists pgcrypto with schema extensions;

create or replace function public.am_admin_set_password(p_user uuid, p_password text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.am_is_admin() then raise exception 'Bukan admin'; end if;
  if p_password is null or length(p_password) < 8 then raise exception 'Kata laluan mesti sekurang-kurangnya 8 aksara'; end if;
  if exists (select 1 from public.am_admins a join auth.users u on lower(u.email) = lower(a.email) where u.id = p_user) and p_user <> auth.uid() then
    raise exception 'Tidak boleh tukar kata laluan admin lain';
  end if;
  update auth.users
     set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')),
         updated_at = now()
   where id = p_user;
  if not found then raise exception 'Pengguna tidak dijumpai'; end if;
  delete from auth.sessions where user_id = p_user;
  delete from auth.refresh_tokens where user_id = p_user::text;
end $$;

revoke all on function public.am_admin_set_password(uuid, text) from public, anon;
grant execute on function public.am_admin_set_password(uuid, text) to authenticated;
