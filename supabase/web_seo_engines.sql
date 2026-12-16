-- Bing, ChatGPT y Copilot (/admin › SEO y Google): estado de la configuración automática de Bing Webmaster Tools
-- y del aviso de cambios por IndexNow. Una fila por buscador ('bing', 'indexnow') con su estado en jsonb.
-- No es contenido de la web: el cron de IndexNow escribe aquí y nunca en web_docs ni en web_doc_versions.
--
-- Solo editores web (is_web_editor) leen y escriben; el cron usa la clave de servicio. Se puede correr más de una vez.

create table if not exists public.web_seo_engines (
  engine text primary key check (engine in ('bing', 'indexnow')),
  state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.web_seo_engines enable row level security;
alter table public.web_seo_engines force row level security;
revoke all on public.web_seo_engines from anon, authenticated;
grant select, insert, update, delete on public.web_seo_engines to authenticated;
drop policy if exists web_seo_engines_editor on public.web_seo_engines;
create policy web_seo_engines_editor on public.web_seo_engines for all to authenticated using (public.is_web_editor()) with check (public.is_web_editor());
