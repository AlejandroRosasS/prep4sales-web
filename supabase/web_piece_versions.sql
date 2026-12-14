-- Historial de ilustraciones de /admin › Ilustraciones. Aplicada en la base TheSquishBox el 2026-12-14.
create table if not exists public.web_piece_versions (
  id uuid primary key default gen_random_uuid(),
  site text not null,
  piece text not null,
  html text not null check (length(html) <= 400000),
  file_name text not null default '',
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
create index if not exists web_piece_versions_site_piece_idx on public.web_piece_versions (site, piece, created_at desc);
alter table public.web_piece_versions enable row level security;
alter table public.web_piece_versions force row level security;
revoke all on public.web_piece_versions from anon, authenticated;
grant select, insert on public.web_piece_versions to authenticated;
create policy web_piece_versions_select on public.web_piece_versions for select to authenticated using (public.is_web_editor());
create policy web_piece_versions_insert on public.web_piece_versions for insert to authenticated with check (public.is_web_editor());
