-- Audit log for the private-beta confidentiality gate.
-- Run once in the Supabase SQL editor.

create table if not exists public.nda_acceptances (
  id uuid primary key default gen_random_uuid(),
  tester_name text not null,
  tester_email text,
  created_at timestamptz not null default now()
);

alter table public.nda_acceptances enable row level security;

do $$
begin
  create policy "nda_acceptances_insert" on public.nda_acceptances
    for insert to anon, authenticated
    with check (char_length(trim(tester_name)) > 0);
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create policy "nda_acceptances_select" on public.nda_acceptances
    for select to anon, authenticated
    using (true);
exception
  when duplicate_object then null;
end $$;

grant select, insert on public.nda_acceptances to anon, authenticated;
