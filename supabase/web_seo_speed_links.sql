-- Google por producto · velocidad en celular y enlaces (/admin › Google › Qoti | Shopin › Velocidad, Enlaces).
-- Adaptado de la Inteligencia SEO de Shopin (TheSquishBox, migraciones 0040_seo_speed y 0041_seo_links).
-- Aquí no hay tenant ni planes: la clave es el producto y se ve todo.
--
-- · web_seo_speed: última medición de PageSpeed Insights (celular) de cada página del producto: la landing y
--   las 3 con más clics en Google. Si una medición falla se guarda el error y se conservan los números anteriores.
-- · web_seo_links: mediciones de enlaces de otras webs hacia las páginas del producto (Bing Webmaster Tools).
-- · El checklist «Fuera de tu web» usa web_seo_recos con claves off:<paso>; no necesita tabla.
--
-- Solo editores web (is_web_editor) leen y escriben; el cron usa la clave de servicio. Se puede correr más de una vez.

create table if not exists public.web_seo_speed (
  product text not null references public.web_seo_products(product) on delete cascade,
  url text not null,
  strategy text not null default 'mobile' check (strategy in ('mobile', 'desktop')),
  checked_at timestamptz not null default now(),
  score integer,              -- 0 a 100
  lcp_ms integer,             -- laboratorio
  cls numeric(6, 3),
  tbt_ms integer,
  fcp_ms integer,
  field_lcp_ms integer,       -- datos reales de Chrome (CrUX), si hay suficientes visitas
  field_inp_ms integer,
  field_cls numeric(6, 3),
  field_category text,
  error text,
  primary key (product, url, strategy)
);

create table if not exists public.web_seo_links (
  id bigserial primary key,
  product text not null references public.web_seo_products(product) on delete cascade,
  source text not null default 'bing' check (source in ('bing')),
  checked_at timestamptz not null default now(),
  backlinks integer,            -- enlaces que apuntan a páginas del producto
  referring_domains integer,    -- webs distintas que las enlazan (al menos)
  top jsonb not null default '[]'::jsonb,   -- [{url, count}] páginas del producto con más enlaces
  domains jsonb not null default '[]'::jsonb, -- [{domain, count}] webs que enlazan
  error text
);
create index if not exists web_seo_links_product on public.web_seo_links (product, source, checked_at desc);

do $$
declare t text;
begin
  foreach t in array array['web_seo_speed', 'web_seo_links'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists %I on public.%I', t || '_editor', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.is_web_editor()) with check (public.is_web_editor())', t || '_editor', t);
  end loop;
end $$;
grant usage, select on sequence public.web_seo_links_id_seq to authenticated;
revoke all on sequence public.web_seo_links_id_seq from anon;
