-- =====================================================================
--  Mini Help Desk — database setup
--  Paste this whole file into Supabase → SQL Editor → New query → Run.
--  It is safe to run more than once.
-- =====================================================================

-- 1. The "tickets" table: one row per support request.
create table if not exists public.tickets (
  -- Ticket number. Counts up automatically, starting at 1001.
  id            bigint generated always as identity (start with 1001) primary key,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  -- Filled in by the customer
  name          text not null check (char_length(name) between 1 and 100),
  email         text not null check (char_length(email) between 3 and 200),
  subject       text not null check (char_length(subject) between 1 and 200),
  category      text not null check (category in ('Billing', 'Technical Issue', 'Account', 'Other')),
  description   text not null check (char_length(description) between 1 and 5000),

  -- Managed by the support team
  status        text not null default 'New' check (status in ('New', 'In Progress', 'Resolved')),
  priority      text check (priority in ('Low', 'Medium', 'High')),
  internal_notes text check (char_length(internal_notes) <= 5000)
);

-- Speeds up "newest first" and "filter by status".
create index if not exists tickets_created_at_idx on public.tickets (created_at desc);
create index if not exists tickets_status_idx on public.tickets (status);

-- 2. Keep "updated_at" current whenever a ticket changes.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tickets_set_updated_at on public.tickets;
create trigger tickets_set_updated_at
  before update on public.tickets
  for each row execute function public.set_updated_at();

-- 3. Permissions (Row Level Security).
--    DEMO MODE: there is no login yet, so anyone with the app's public key
--    can create, view and update tickets. Deleting is NOT allowed.
--    Only use made-up data. Replace these rules once you add a login.
alter table public.tickets enable row level security;

-- Let the app's public key reach the table (the rules below still apply).
grant select, insert, update on public.tickets to anon, authenticated;

drop policy if exists "Demo: anyone can create tickets" on public.tickets;
create policy "Demo: anyone can create tickets"
  on public.tickets for insert
  to anon, authenticated
  with check (status = 'New' and priority is null and internal_notes is null);

drop policy if exists "Demo: anyone can view tickets" on public.tickets;
create policy "Demo: anyone can view tickets"
  on public.tickets for select
  to anon, authenticated
  using (true);

drop policy if exists "Demo: anyone can update tickets" on public.tickets;
create policy "Demo: anyone can update tickets"
  on public.tickets for update
  to anon, authenticated
  using (true)
  with check (true);

-- 4. Sample tickets so the dashboard isn't empty (all made-up).
--    Only added if the table is empty.
insert into public.tickets (name, email, subject, category, description, status, priority, internal_notes, created_at)
select * from (values
  ('Maya Chen',      'maya.chen@example.com',   'Charged twice this month',            'Billing',         'I see two charges of $29 on my card for the December renewal. Can you refund one?', 'New',         'High',   null,                                                   now() - interval '2 hours'),
  ('Jordan Ellis',   'jordan@example.com',      'Can''t reset my password',            'Account',         'The password reset email never arrives. I checked my spam folder too.',             'In Progress', 'Medium', 'Checked email logs: messages bouncing. Asked customer for an alternate address.', now() - interval '1 day'),
  ('Priya Natarajan','priya.n@example.com',     'Dashboard won''t load in Safari',     'Technical Issue', 'Since yesterday the dashboard shows a blank white page in Safari 18. Chrome works.', 'In Progress', 'High',   'Reproduced on Safari 18.1. Escalated to engineering.', now() - interval '2 days'),
  ('Sam Okafor',     'sam.okafor@example.com',  'How do I add a teammate?',            'Account',         'We just upgraded to the Team plan. Where do I invite my colleague?',              'Resolved',    'Low',    'Sent link to the "Invite users" help article. Customer confirmed it worked.', now() - interval '3 days'),
  ('Lena Fischer',   'lena.f@example.com',      'Request for an invoice with VAT ID',  'Billing',         'Could you re-issue my November invoice with our company VAT number added?',       'Resolved',    'Medium', 'Re-issued invoice INV-2048 with VAT ID.',              now() - interval '5 days'),
  ('Carlos Rivera',  'carlos.r@example.com',    'Feature suggestion: dark mode',       'Other',           'Love the product! Any plans to add a dark mode? My eyes would thank you.',        'New',         null,     null,                                                   now() - interval '30 minutes')
) as sample(name, email, subject, category, description, status, priority, internal_notes, created_at)
where not exists (select 1 from public.tickets);
