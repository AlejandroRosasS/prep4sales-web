-- Libro de reclamaciones virtual de las webs de Prep4Sales (prep4sales.com).
-- Aditiva: no toca tablas existentes. Aplicada en el Supabase compartido (zfuauxcppeiqfdpjobxk) el 2026-12-11.
-- · La clave pública NO lee ni escribe las tablas (RLS + FORCE, sin políticas para anon).
-- · Solo web_file_complaint() (security definer) inserta y devuelve el número correlativo del año: 000001-2026.
-- · Los editores de la web (is_web_editor) pueden leer las hojas.

create table if not exists public.web_complaint_counters (
  site text not null,
  year int not null,
  last int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (site, year)
);

create table if not exists public.web_complaints (
  id uuid primary key default gen_random_uuid(),
  site text not null,
  year int not null,
  seq int not null,
  code text not null,
  body jsonb not null,
  status text not null default 'open' check (status in ('open', 'answered')),
  response text not null default '',
  responded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (site, year, seq)
);

alter table public.web_complaint_counters enable row level security;
alter table public.web_complaint_counters force row level security;
alter table public.web_complaints enable row level security;
alter table public.web_complaints force row level security;

revoke all on public.web_complaint_counters from anon, authenticated;
revoke all on public.web_complaints from anon, authenticated;
grant select on public.web_complaints to authenticated;

drop policy if exists web_complaints_editor_read on public.web_complaints;
create policy web_complaints_editor_read on public.web_complaints
  for select to authenticated using (public.is_web_editor());

create or replace function public.web_file_complaint(p_site text, p_body jsonb)
returns table (code text, created_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_year int := extract(year from (now() at time zone 'America/Lima'))::int;
  v_seq int;
  v_code text;
  v_at timestamptz;
begin
  if p_site is null or p_site !~ '^[a-z0-9-]{2,40}$' then raise exception 'site inválido'; end if;
  if p_body is null or jsonb_typeof(p_body) <> 'object' or length(p_body::text) > 20000 then raise exception 'hoja inválida'; end if;
  if coalesce(p_body #>> '{consumer,email}', '') = '' or coalesce(p_body ->> 'detail', '') = '' then raise exception 'hoja incompleta'; end if;

  insert into web_complaint_counters as k (site, year, last) values (p_site, v_year, 1)
  on conflict (site, year) do update set last = k.last + 1, updated_at = now()
  returning k.last into v_seq;

  v_code := lpad(v_seq::text, 6, '0') || '-' || v_year;
  insert into web_complaints (site, year, seq, code, body) values (p_site, v_year, v_seq, v_code, p_body)
  returning web_complaints.created_at into v_at;
  return query select v_code, v_at;
end;
$$;

revoke all on function public.web_file_complaint(text, jsonb) from public;
grant execute on function public.web_file_complaint(text, jsonb) to anon, authenticated;
