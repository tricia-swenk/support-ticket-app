-- =====================================================================
--  Mini Help Desk — login permissions
--
--  WHEN TO RUN THIS:
--    Run it AFTER setup.sql, and BEFORE (or right as) the login version
--    of the app goes live. The new customer form depends on the
--    "create_ticket" function below, so if the new app goes live first,
--    customers will see an error until you run this file.
--
--  HOW: Supabase → SQL Editor → New query → paste this whole file → Run.
--  It is safe to run more than once.
--
--  WHAT IT DOES:
--    • Visitors who are NOT logged in can only create new tickets
--      (through the create_ticket function). They cannot view or
--      update any tickets.
--    • Logged-in team members can view and update tickets.
--    • Nobody can delete tickets through the app.
-- =====================================================================

-- 1. Remove the old "demo mode" rules that let anyone view and update tickets.
drop policy if exists "Demo: anyone can create tickets" on public.tickets;
drop policy if exists "Demo: anyone can view tickets"   on public.tickets;
drop policy if exists "Demo: anyone can update tickets" on public.tickets;

-- Make sure Row Level Security is switched on.
alter table public.tickets enable row level security;

-- 2. Table access.
--    "anon" = visitors who are not logged in. They get NO direct access to
--    the table at all; they can only use the create_ticket function below.
--    "authenticated" = logged-in team members. They can view and update.
revoke all on public.tickets from anon, authenticated;
grant select, update on public.tickets to authenticated;

-- 3. Rules for logged-in team members.
--    The "is_anonymous" check blocks Supabase's optional "anonymous sign-in"
--    feature (if it were ever switched on), so only real accounts get in.
drop policy if exists "Team can view tickets" on public.tickets;
create policy "Team can view tickets"
  on public.tickets for select
  to authenticated
  using (coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false);

drop policy if exists "Team can update tickets" on public.tickets;
create policy "Team can update tickets"
  on public.tickets for update
  to authenticated
  using (coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false)
  with check (coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false);

-- 4. The customer form's "save ticket" function.
--    It saves a new ticket and hands back ONLY the ticket number, so
--    customers still see their number without being able to read tickets.
--    New tickets always start as "New" with no priority and no notes.
--    "security definer" lets this one function write to the table even
--    though visitors have no direct access to it.
create or replace function public.create_ticket(
  p_name        text,
  p_email       text,
  p_subject     text,
  p_category    text,
  p_description text
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id bigint;
begin
  insert into public.tickets (name, email, subject, category, description)
  values (p_name, p_email, p_subject, p_category, p_description)
  returning id into new_id;

  return new_id;
end;
$$;

-- Only allow the app (logged in or not) to call this function.
revoke all on function public.create_ticket(text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.create_ticket(text, text, text, text, text) to anon, authenticated;

-- 5. Tell Supabase's API to notice the new function right away.
notify pgrst, 'reload schema';
