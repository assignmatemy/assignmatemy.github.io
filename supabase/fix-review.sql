-- AssignMate: kemas kini fungsi sahkan/tolak bayaran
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

-- tutup resit pendua untuk pengguna yang sudah disahkan
update public.am_payments p set status = 'rejected', reviewed_at = now()
 where p.status = 'pending'
   and exists (select 1 from public.am_payments a where a.user_id = p.user_id and a.status = 'approved');
