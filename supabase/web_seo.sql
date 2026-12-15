-- Google por producto (/admin › Google): Search Console y GA4 de Qoti y de Shopin, cada uno con lo suyo.
-- Adaptado de la Inteligencia SEO de Shopin (TheSquishBox, migraciones 0037-0039). Aquí no hay tenant:
-- el alcance es el PRODUCTO ('qoti', 'shopin'; se pueden agregar más) y se ve todo, sin planes ni candados.
--
-- · web_seo_products: ajustes y estado de cada producto. page_regex decide qué URLs son suyas
--   (www.prep4sales.com/qoti… y qoti.prep4sales.com/… para Qoti). Se usa como filtro en Search Console
--   (RE2) y sobre las páginas de entrada de GA4.
-- · web_seo_daily / page_daily / query_daily: datos de Search Console ya filtrados al producto.
-- · web_seo_keyword_groups / keywords: palabras objetivo de cada producto.
-- · web_seo_recos: oportunidades marcadas como hechas o descartadas.
-- · web_seo_ga_daily: GA4 por día, canal, host y página de entrada: sesiones, interacciones y leads.
-- · web_seo_report(producto, días) y web_seo_ga_report(producto, días): todo lo que muestra el panel.
--
-- Solo editores web (is_web_editor: super admin de Shopin con 2FA) leen y escriben; el cron usa la clave de servicio.
-- Se puede correr más de una vez.

create table if not exists public.web_seo_products (
  product text primary key check (product ~ '^[a-z0-9-]{2,30}$'),
  name text not null,
  sort integer not null default 0,
  page_regex text not null,
  site_url text,                       -- propiedad de Search Console que se usa (se detecta sola)
  status text not null default 'pending' check (status in ('pending', 'ok', 'no_access', 'error')),
  last_sync_at timestamptz,
  last_error text,
  data_from date,
  data_until date,
  ga_property_id text check (ga_property_id is null or ga_property_id ~ '^[0-9]{5,15}$'),
  ga_status text not null default 'pending' check (ga_status in ('pending', 'ok', 'error')),
  ga_error text,
  ga_from date,
  ga_until date,
  ga_synced_at timestamptz,
  updated_at timestamptz not null default now()
);
insert into public.web_seo_products (product, name, sort, page_regex) values
  ('qoti', 'Qoti', 1, '^https://(qoti\.prep4sales\.com|(www\.)?prep4sales\.com/qoti)([/?#]|$)'),
  ('shopin', 'Shopin', 2, '^https://(shopin\.prep4sales\.com|(www\.)?prep4sales\.com/shopin)([/?#]|$)')
on conflict (product) do nothing;
-- Eventos de GA4 que cuentan como lead (separados por coma).
alter table public.web_seo_products add column if not exists lead_events text not null default 'generate_lead';

create table if not exists public.web_seo_sync_runs (
  id bigint generated always as identity primary key,
  product text not null references public.web_seo_products(product) on delete cascade,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  ok boolean,
  day_from date,
  day_to date,
  rows integer not null default 0,
  requests integer not null default 0,
  message text
);
create index if not exists web_seo_sync_runs_product on public.web_seo_sync_runs (product, started_at desc);

create table if not exists public.web_seo_daily (
  product text not null references public.web_seo_products(product) on delete cascade,
  day date not null,
  clicks integer not null default 0,
  impressions integer not null default 0,
  position real,
  primary key (product, day)
);

create table if not exists public.web_seo_page_daily (
  product text not null references public.web_seo_products(product) on delete cascade,
  day date not null,
  page text not null,
  clicks integer not null default 0,
  impressions integer not null default 0,
  position real,
  primary key (product, day, page)
);

create table if not exists public.web_seo_query_daily (
  product text not null references public.web_seo_products(product) on delete cascade,
  day date not null,
  query text not null,
  page text not null,
  device text not null,
  clicks integer not null default 0,
  impressions integer not null default 0,
  position real,
  primary key (product, day, query, page, device)
);
create index if not exists web_seo_query_daily_query on public.web_seo_query_daily (product, query);

create table if not exists public.web_seo_keyword_groups (
  id uuid primary key default gen_random_uuid(),
  product text not null references public.web_seo_products(product) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 60),
  is_brand boolean not null default false,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists web_seo_keyword_groups_product on public.web_seo_keyword_groups (product);

create table if not exists public.web_seo_keywords (
  id uuid primary key default gen_random_uuid(),
  product text not null references public.web_seo_products(product) on delete cascade,
  group_id uuid references public.web_seo_keyword_groups(id) on delete set null,
  phrase text not null check (length(trim(phrase)) between 1 and 120),
  match text not null default 'contains' check (match in ('exact', 'contains')),
  priority smallint not null default 2 check (priority between 1 and 3),
  target_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists web_seo_keywords_phrase on public.web_seo_keywords (product, lower(trim(phrase)));

create table if not exists public.web_seo_recos (
  product text not null references public.web_seo_products(product) on delete cascade,
  key text not null,
  state text not null check (state in ('done', 'dismissed')),
  updated_at timestamptz not null default now(),
  primary key (product, key)
);

create table if not exists public.web_seo_ga_daily (
  product text not null references public.web_seo_products(product) on delete cascade,
  day date not null,
  channel text not null,
  host text not null,
  landing text not null,
  sessions integer not null default 0,
  engaged integer not null default 0,
  leads integer not null default 0,
  primary key (product, day, channel, host, landing)
);

-- Seguridad: igual que web_docs. Sin anon; authenticated solo si es editor web.
do $$
declare t text;
begin
  foreach t in array array['web_seo_products', 'web_seo_sync_runs', 'web_seo_daily', 'web_seo_page_daily', 'web_seo_query_daily',
                           'web_seo_keyword_groups', 'web_seo_keywords', 'web_seo_recos', 'web_seo_ga_daily'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists %I on public.%I', t || '_editor', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.is_web_editor()) with check (public.is_web_editor())', t || '_editor', t);
  end loop;
end $$;

create or replace function public.web_seo_kw_match(q text, phrase text, how text)
returns boolean language sql immutable as $$
  select case when how = 'exact' then lower(q) = lower(trim(phrase))
              else strpos(lower(q), lower(trim(phrase))) > 0 end;
$$;

-- Informe de Search Console de un producto. Mismo cálculo que seo_report de Shopin: período que termina en el
-- último día sincronizado, comparado con el anterior del mismo largo; posición ponderada por impresiones.
create or replace function public.web_seo_report(p_product text, n_days integer)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  d_to date;
  d_from date;
  p_to date;
  p_from date;
  res jsonb;
begin
  if not (public.is_web_editor() or auth.role() = 'service_role') then return null; end if;
  if not exists (select 1 from public.web_seo_products where product = p_product) then return null; end if;
  n_days := greatest(1, least(coalesce(n_days, 28), 486));
  select coalesce(data_until, ((now() at time zone 'America/Lima')::date - 1)) into d_to from public.web_seo_products where product = p_product;
  d_from := d_to - (n_days - 1);
  p_to := d_from - 1;
  p_from := p_to - (n_days - 1);

  with
  tot as (
    select
      coalesce(sum(clicks) filter (where day between d_from and d_to), 0) as c,
      coalesce(sum(impressions) filter (where day between d_from and d_to), 0) as i,
      sum(position * impressions) filter (where day between d_from and d_to) as pw,
      count(*) filter (where day between d_from and d_to) as days,
      coalesce(sum(clicks) filter (where day between p_from and p_to), 0) as pc,
      coalesce(sum(impressions) filter (where day between p_from and p_to), 0) as pi,
      sum(position * impressions) filter (where day between p_from and p_to) as ppw,
      count(*) filter (where day between p_from and p_to) as pdays
    from public.web_seo_daily where product = p_product and day between p_from and d_to
  ),
  qrows as (select * from public.web_seo_query_daily where product = p_product and day between p_from and d_to),
  qagg as (
    select query,
      sum(clicks) filter (where day >= d_from) as c,
      sum(impressions) filter (where day >= d_from) as i,
      sum(position * impressions) filter (where day >= d_from) as pw,
      sum(clicks) filter (where day <= p_to) as pc,
      sum(impressions) filter (where day <= p_to) as pi,
      sum(position * impressions) filter (where day <= p_to) as ppw
    from qrows group by query
  ),
  qfirst as (
    select query, min(day) as first_day from public.web_seo_query_daily
    where product = p_product and query in (select query from qagg where coalesce(i, 0) > 0) group by query
  ),
  kws as (
    select k.*, g.name as group_name, coalesce(g.is_brand, false) as is_brand
    from public.web_seo_keywords k left join public.web_seo_keyword_groups g on g.id = k.group_id
    where k.product = p_product
  ),
  kstats as (
    select k.id,
      coalesce(sum(r.clicks) filter (where r.day >= d_from), 0) as c,
      coalesce(sum(r.impressions) filter (where r.day >= d_from), 0) as i,
      sum(r.position * r.impressions) filter (where r.day >= d_from) as pw,
      coalesce(sum(r.impressions) filter (where r.day <= p_to), 0) as pi,
      sum(r.position * r.impressions) filter (where r.day <= p_to) as ppw
    from kws k left join qrows r on public.web_seo_kw_match(r.query, k.phrase, k.match)
    group by k.id
  ),
  kseen as (
    select k.id, min(r.day) as first_day, max(r.day) as last_day
    from kws k join public.web_seo_query_daily r
      on r.product = p_product and r.impressions > 0 and public.web_seo_kw_match(r.query, k.phrase, k.match)
    group by k.id
  ),
  kpage as (
    select distinct on (k.id) k.id, r.page
    from kws k join qrows r on r.day >= d_from and public.web_seo_kw_match(r.query, k.phrase, k.match)
    group by k.id, r.page order by k.id, sum(r.impressions) desc
  ),
  gstats as (
    select g.id,
      coalesce(sum(r.clicks) filter (where r.day >= d_from), 0) as c,
      coalesce(sum(r.impressions) filter (where r.day >= d_from), 0) as i,
      sum(r.position * r.impressions) filter (where r.day >= d_from) as pw,
      coalesce(sum(r.impressions) filter (where r.day <= p_to), 0) as pi
    from public.web_seo_keyword_groups g
    left join qrows r on exists (
      select 1 from public.web_seo_keywords k
      where k.group_id = g.id and k.active and public.web_seo_kw_match(r.query, k.phrase, k.match))
    where g.product = p_product
    group by g.id
  ),
  brand as (
    select
      coalesce(sum(r.impressions) filter (where b), 0) as bi,
      coalesce(sum(r.clicks) filter (where b), 0) as bc,
      coalesce(sum(r.impressions) filter (where not b), 0) as gi,
      coalesce(sum(r.clicks) filter (where not b), 0) as gc
    from (
      select r.*, exists (
        select 1 from kws k where k.is_brand and k.active and public.web_seo_kw_match(r.query, k.phrase, k.match)) as b
      from qrows r where r.day >= d_from
    ) r
  ),
  pages as (
    select page,
      sum(clicks) filter (where day >= d_from) as c,
      sum(impressions) filter (where day >= d_from) as i,
      sum(position * impressions) filter (where day >= d_from) as pw,
      sum(impressions) filter (where day <= p_to) as pi
    from public.web_seo_page_daily where product = p_product and day between p_from and d_to
    group by page
  )
  select jsonb_build_object(
    'from', d_from, 'to', d_to, 'prev_from', p_from, 'prev_to', p_to,
    'product', (select to_jsonb(s) from public.web_seo_products s where s.product = p_product),
    'history_from', (select min(day) from public.web_seo_daily where product = p_product),
    'totals', (select jsonb_build_object(
        'clicks', c, 'impressions', i, 'position', case when i > 0 then round((pw / i)::numeric, 1) end, 'days', days,
        'prev_clicks', pc, 'prev_impressions', pi, 'prev_position', case when pi > 0 then round((ppw / pi)::numeric, 1) end, 'prev_days', pdays)
      from tot),
    'series', coalesce((select jsonb_agg(jsonb_build_object('day', day, 'clicks', clicks, 'impressions', impressions, 'position', round(position::numeric, 1)) order by day)
      from public.web_seo_daily where product = p_product and day between d_from and d_to), '[]'::jsonb),
    'query_count', (select count(*) from qagg where coalesce(i, 0) > 0),
    'queries', coalesce((select jsonb_agg(x order by (x->>'impressions')::int desc) from (
        select jsonb_build_object('query', q.query, 'clicks', coalesce(q.c, 0), 'impressions', coalesce(q.i, 0),
          'position', case when q.i > 0 then round((q.pw / q.i)::numeric, 1) end,
          'prev_impressions', coalesce(q.pi, 0), 'prev_position', case when q.pi > 0 then round((q.ppw / q.pi)::numeric, 1) end,
          'first_day', f.first_day,
          'targeted', exists (select 1 from kws k where k.active and public.web_seo_kw_match(q.query, k.phrase, k.match))) as x
        from qagg q left join qfirst f on f.query = q.query
        where coalesce(q.i, 0) > 0 order by q.i desc limit 200) t), '[]'::jsonb),
    'pages', coalesce((select jsonb_agg(jsonb_build_object('page', page, 'clicks', coalesce(c, 0), 'impressions', coalesce(i, 0),
          'position', case when i > 0 then round((pw / i)::numeric, 1) end, 'prev_impressions', coalesce(pi, 0)) order by i desc nulls last)
      from (select * from pages where coalesce(i, 0) > 0 or coalesce(pi, 0) > 0 order by i desc nulls last limit 50) p), '[]'::jsonb),
    'brand', (select jsonb_build_object('impressions', bi, 'clicks', bc, 'generic_impressions', gi, 'generic_clicks', gc,
        'has_brand_group', exists (select 1 from kws where is_brand and active)) from brand),
    'groups', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'is_brand', g.is_brand, 'sort', g.sort,
          'clicks', s.c, 'impressions', s.i, 'position', case when s.i > 0 then round((s.pw / s.i)::numeric, 1) end,
          'prev_impressions', s.pi) order by g.sort, g.name)
      from public.web_seo_keyword_groups g join gstats s on s.id = g.id), '[]'::jsonb),
    'keywords', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'phrase', k.phrase, 'match', k.match, 'priority', k.priority,
          'group_id', k.group_id, 'group', k.group_name, 'is_brand', k.is_brand, 'target_url', k.target_url, 'active', k.active,
          'created_at', k.created_at,
          'clicks', s.c, 'impressions', s.i, 'position', case when s.i > 0 then round((s.pw / s.i)::numeric, 1) end,
          'prev_impressions', s.pi, 'prev_position', case when s.pi > 0 then round((s.ppw / s.pi)::numeric, 1) end,
          'first_day', e.first_day, 'last_day', e.last_day, 'page', p.page) order by k.priority, s.i desc, k.phrase)
      from kws k join kstats s on s.id = k.id left join kseen e on e.id = k.id left join kpage p on p.id = k.id), '[]'::jsonb),
    'recos', coalesce((select jsonb_object_agg(key, state) from public.web_seo_recos where product = p_product), '{}'::jsonb)
  ) into res;
  return res;
end;
$$;
revoke execute on function public.web_seo_report(text, integer) from public, anon;
grant execute on function public.web_seo_report(text, integer) to authenticated, service_role;

-- Resultados de GA4 de un producto: visitas y leads por canal, desde Google (orgánico) y en total, por página de entrada.
create or replace function public.web_seo_ga_report(p_product text, n_days integer)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  d_to date;
  d_from date;
  p_to date;
  p_from date;
  res jsonb;
begin
  if not (public.is_web_editor() or auth.role() = 'service_role') then return null; end if;
  n_days := greatest(1, least(coalesce(n_days, 28), 486));
  select coalesce(ga_until, ((now() at time zone 'America/Lima')::date - 1)) into d_to from public.web_seo_products where product = p_product;
  if d_to is null then return null; end if;
  d_from := d_to - (n_days - 1);
  p_to := d_from - 1;
  p_from := p_to - (n_days - 1);
  with
  r as (select *, channel in ('Organic Search', 'Organic Shopping') as org from public.web_seo_ga_daily where product = p_product and day between p_from and d_to),
  gsc as (
    select rtrim(regexp_replace(page, '^https?://([^/?#]+)([^?#]*).*$', '\1\2'), '/') as k, sum(clicks) as clicks
    from public.web_seo_page_daily where product = p_product and day between d_from and d_to group by 1
  ),
  pages as (
    select host, landing,
      sum(sessions) filter (where day >= d_from) as s, sum(leads) filter (where day >= d_from) as l,
      sum(sessions) filter (where day >= d_from and org) as os, sum(leads) filter (where day >= d_from and org) as ol,
      sum(engaged) filter (where day >= d_from) as e
    from r group by host, landing
  )
  select jsonb_build_object(
    'from', d_from, 'to', d_to, 'prev_from', p_from, 'prev_to', p_to,
    'totals', (select jsonb_build_object(
        'sessions', coalesce(sum(sessions) filter (where day >= d_from), 0),
        'engaged', coalesce(sum(engaged) filter (where day >= d_from), 0),
        'leads', coalesce(sum(leads) filter (where day >= d_from), 0),
        'org_sessions', coalesce(sum(sessions) filter (where day >= d_from and org), 0),
        'org_leads', coalesce(sum(leads) filter (where day >= d_from and org), 0),
        'prev_sessions', coalesce(sum(sessions) filter (where day <= p_to), 0),
        'prev_leads', coalesce(sum(leads) filter (where day <= p_to), 0),
        'prev_org_sessions', coalesce(sum(sessions) filter (where day <= p_to and org), 0),
        'prev_org_leads', coalesce(sum(leads) filter (where day <= p_to and org), 0)) from r),
    'channels', coalesce((select jsonb_agg(jsonb_build_object('channel', channel, 'sessions', s, 'leads', l, 'prev_sessions', ps) order by s desc) from (
        select channel, sum(sessions) filter (where day >= d_from) as s, sum(leads) filter (where day >= d_from) as l,
          sum(sessions) filter (where day <= p_to) as ps
        from r group by channel) c where coalesce(s, 0) > 0 or coalesce(ps, 0) > 0), '[]'::jsonb),
    'series', coalesce((select jsonb_agg(jsonb_build_object('day', day, 'sessions', s, 'org_sessions', os, 'leads', l) order by day) from (
        select day, sum(sessions) as s, sum(sessions) filter (where org) as os, sum(leads) as l
        from r where day >= d_from group by day) d), '[]'::jsonb),
    'pages', coalesce((select jsonb_agg(jsonb_build_object('host', host, 'landing', landing, 'sessions', coalesce(s, 0), 'leads', coalesce(l, 0),
          'org_sessions', coalesce(os, 0), 'org_leads', coalesce(ol, 0), 'engaged', coalesce(e, 0),
          'gsc_clicks', (select g.clicks from gsc g where g.k = rtrim(p.host || split_part(p.landing, '?', 1), '/'))) order by s desc nulls last)
      from (select * from pages where coalesce(s, 0) > 0 order by s desc limit 50) p), '[]'::jsonb)
  ) into res;
  return res;
end;
$$;
revoke execute on function public.web_seo_ga_report(text, integer) from public, anon;
grant execute on function public.web_seo_ga_report(text, integer) to authenticated, service_role;
