-- Servicios adicionales de Shopin que se muestran en www.prep4sales.com/shopin.
-- platform_services solo la leen los admins de plataforma (RLS); esta función expone a la web pública
-- únicamente los servicios ACTIVOS y solo sus campos de vitrina (sin metas internas ni planes).
create or replace function public.web_shopin_services()
returns table (id uuid, name text, summary text, details text, price numeric, price_from boolean, billing text, min_months integer, quote boolean, sort integer)
language sql
stable
security definer
set search_path = public
as $$
  select s.id, s.name, s.summary, s.details, s.price, s.price_from, s.billing, s.min_months, s.quote, s.sort
  from public.platform_services s
  where s.active
  order by s.sort, s.name;
$$;
revoke all on function public.web_shopin_services() from public;
grant execute on function public.web_shopin_services() to anon, authenticated;
