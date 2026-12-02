-- Activity/audit history for admin enquiry updates (status changes, notes,
-- conversions). Written by admin server actions; read by the admin enquiries UI.

create table if not exists public.enquiry_activity_history (
  id           uuid primary key default gen_random_uuid(),
  enquiry_id   uuid not null references public.enquiries(id) on delete cascade,
  from_status  public.enquiry_status,
  to_status    public.enquiry_status not null,
  note         text,
  actor_id     uuid,
  actor_name   text not null,
  created_at   timestamptz not null default now()
);

create index if not exists enquiry_activity_history_enquiry_idx
  on public.enquiry_activity_history (enquiry_id, created_at desc);

alter table public.enquiry_activity_history enable row level security;

-- Admins only: the public never reads or writes activity history.
drop policy if exists "enquiry_activity_admin_all" on public.enquiry_activity_history;
create policy "enquiry_activity_admin_all" on public.enquiry_activity_history
  for all using (public.is_admin()) with check (public.is_admin());
