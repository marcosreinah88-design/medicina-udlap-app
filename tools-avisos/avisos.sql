-- Avisos al celular de Carrera de Medicina (med_avisos_*). Se corre en el SQL Editor de Supabase o con psql.
-- Es idempotente: se puede correr otra vez sin romper nada. NO borra tablas ni objetos de otras apps
-- (la base es compartida con Comunidad y con APP-MED): todo lo nuevo lleva el prefijo med_avisos_.
--
-- Qué guarda:
--   med_avisos_sub  : la suscripción push de cada aparato. La fila se identifica con id = sha256 de su secreto
--                     (p_a). El secreto en claro NUNCA se guarda: sin él no se puede borrar ni cambiar la fila.
--   med_avisos_cola : la HORA (at) de cada aviso y un código al azar (k). El texto del aviso NO sube: lo arma el
--                     celular al llegar. prox = cuándo toca revisarlo (se mueve 2 min si la función se cae a medias).
-- Quién lee/escribe: nadie directo (RLS encendido sin reglas, sin permisos de tabla). La app llama
-- med_avisos_guardar / med_avisos_borrar como anon. La función "med-avisos" (servidor) llama las demás con service_role.
-- El reloj (reloj.sql) corre med_avisos_limpiar como postgres.

-- 1) Tablas --------------------------------------------------------------------------------------------------
create table if not exists public.med_avisos_sub (
  id bytea primary key,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  actualizado timestamptz not null default now()
);
create table if not exists public.med_avisos_cola (
  sub bytea not null references public.med_avisos_sub (id) on delete cascade,
  k text not null,
  at timestamptz not null,
  prox timestamptz not null,
  primary key (sub, k)
);
create index if not exists med_avisos_cola_prox on public.med_avisos_cola (prox);
alter table public.med_avisos_sub enable row level security;
alter table public.med_avisos_cola enable row level security;
revoke all on table public.med_avisos_sub, public.med_avisos_cola from public, anon, authenticated;

-- 2) Secretos en Vault ----------------------------------------------------------------------------------------
-- Contraseña del reloj: la crea la base sola (nadie la ve ni la copia). El reloj la manda y med_avisos_reloj_ok la revisa.
do $$ begin
  if not exists (select 1 from vault.secrets where name = 'med_avisos_reloj') then
    perform vault.create_secret(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
      'med_avisos_reloj', 'Reloj de avisos (med) → función med-avisos');
  end if;
end $$;

-- 3) Funciones que llama la app (anon) -------------------------------------------------------------------------
-- La app guarda su suscripción y reemplaza sus avisos pendientes. p_items = [{"at": ms desde 1970, "k": "código"}].
-- p_a = secreto del aparato (43 caracteres base64url, lo genera la app y se queda en su celular).
-- Devuelve cuántos avisos quedaron guardados.
create or replace function public.med_avisos_guardar(p_a text, p_sub jsonb, p_items jsonb) returns int
language plpgsql security definer set search_path = '' as $$
declare
  h bytea;
  ep text := p_sub->>'endpoint';
  pk text := p_sub->'keys'->>'p256dh';
  au text := p_sub->'keys'->>'auth';
  n int;
begin
  if p_a is null or p_a !~ '^[A-Za-z0-9_-]{43}$' then raise exception 'clave'; end if;
  h := sha256(convert_to(p_a, 'UTF8'));
  -- Solo servicios de push reales (no se puede usar para mandar peticiones a otro lado).
  if ep is null or length(ep) > 1000
     or ep !~ '^https://(([a-z0-9-]+\.)*push\.apple\.com|fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)/' then
    raise exception 'endpoint';
  end if;
  if pk is null or pk !~ '^[A-Za-z0-9_-]{86,88}$' or au is null or au !~ '^[A-Za-z0-9_-]{22,24}$' then raise exception 'llaves'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) > 200 then raise exception 'items'; end if;
  if not exists (select 1 from public.med_avisos_sub where id = h)
     -- tope: 2000 aparatos × 200 avisos caben de sobra en el plan gratis (500 MB); subirlo aquí si hace falta
     and (select count(*) from (select 1 from public.med_avisos_sub limit 2000) z) >= 2000 then
    raise exception 'lleno';
  end if;
  -- El endpoint es único: si otro secreto lo tenía (el celular cambió de sesión), esa fila se quita primero.
  delete from public.med_avisos_sub s where s.endpoint = ep and s.id <> h;
  insert into public.med_avisos_sub as s (id, endpoint, p256dh, auth, actualizado) values (h, ep, pk, au, now())
    on conflict (id) do update set endpoint = excluded.endpoint, p256dh = excluded.p256dh,
      auth = excluded.auth, actualizado = now();
  -- Reemplaza la cola, pero conserva los avisos que ya tocaron (at <= now()) y siguen pendientes.
  delete from public.med_avisos_cola c where c.sub = h and c.at > now();
  insert into public.med_avisos_cola (sub, k, at, prox)
    select h, z.k, z.t, z.t
      from (
        select x->>'k' as k,
               case when (x->>'at') ~ '^[0-9]{13}$' then to_timestamp((x->>'at')::bigint / 1000.0) end as t
          from jsonb_array_elements(p_items) x
         where jsonb_typeof(x) = 'object'
      ) z
     where z.k ~ '^[A-Za-z0-9_-]{8,24}$'
       and z.t between now() - interval '1 minute' and now() + interval '32 days'
    on conflict do nothing;
  get diagnostics n = row_count;
  return n;
end $$;

-- "Apagar avisos": borra la suscripción del aparato (y sus avisos, en cascada).
create or replace function public.med_avisos_borrar(p_a text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_a is null or p_a !~ '^[A-Za-z0-9_-]{43}$' then raise exception 'clave'; end if;
  delete from public.med_avisos_sub where id = sha256(convert_to(p_a, 'UTF8'));
end $$;

-- 4) Funciones que llama la función "med-avisos" (service_role) -----------------------------------------------
-- Saca hasta p_lim avisos que tocan (prox <= ahora + 5 s). Los que pasaron hace más de 3 horas se borran sin mandar.
-- Los que se saquen quedan con prox = ahora + 2 min: si la función se cae, se reintentan solos; no se repiten en la misma toma.
create or replace function public.med_avisos_tomar(p_lim int) returns table (sub text, k text, endpoint text, p256dh text, auth text)
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.med_avisos_cola c where c.at < now() - interval '3 hours';
  return query
    with t as (
      select c.sub, c.k from public.med_avisos_cola c
       where c.prox <= now() + interval '5 seconds'
       order by c.prox
       limit greatest(coalesce(p_lim, 0), 0)
       for update skip locked
    ), u as (
      update public.med_avisos_cola c set prox = now() + interval '2 minutes'
        from t where c.sub = t.sub and c.k = t.k
      returning c.sub, c.k
    )
    select encode(u.sub, 'hex'), u.k, s.endpoint, s.p256dh, s.auth
      from u join public.med_avisos_sub s on s.id = u.sub;
end $$;

-- p_ok = [{"s": hex de la suscripción, "k": código}] entregados (o rechazados sin remedio); p_muertos = hex de las suscripciones
-- que Apple/Google dieron por muertas (404/410). Se borran de la cola y, las muertas, también su suscripción.
create or replace function public.med_avisos_hecho(p_ok jsonb, p_muertos text[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.med_avisos_cola c
    using jsonb_to_recordset(coalesce(p_ok, '[]'::jsonb)) as x (s text, k text)
   where c.sub = decode(x.s, 'hex') and c.k = x.k;
  delete from public.med_avisos_sub s
   where s.id = any (array(select decode(m, 'hex') from unnest(coalesce(p_muertos, '{}'::text[])) m));
end $$;

-- Contraseña del reloj: true solo si es la del Vault.
create or replace function public.med_avisos_reloj_ok(p_t text) returns boolean
language sql security definer set search_path = '' as $$
  select coalesce(length(p_t) >= 32 and exists (
    select 1 from vault.decrypted_secrets s where s.name = 'med_avisos_reloj' and s.decrypted_secret = p_t), false);
$$;

-- Llaves VAPID (una sola vez para todo el proyecto). Se guardan en Vault como un solo secreto con texto JSON {"pub","priv"}.
-- Si ya existen, devuelve lo guardado (ignora lo que venga). Si no existen y vienen llaves válidas, las guarda.
-- Si no existen y no vienen válidas, devuelve null. El candado evita que dos llamadas a la vez creen dos juegos.
create or replace function public.med_avisos_llaves(p_pub text, p_priv text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  txt text;
begin
  perform pg_advisory_xact_lock(hashtext('med_avisos_vapid'));
  select s.decrypted_secret into txt from vault.decrypted_secrets s where s.name = 'med_avisos_vapid';
  if txt is not null then return txt::jsonb; end if;
  if p_pub is null or p_priv is null or p_pub !~ '^[A-Za-z0-9_-]{87}$' or p_priv !~ '^[A-Za-z0-9_-]{43}$' then
    return null;
  end if;
  txt := jsonb_build_object('pub', p_pub, 'priv', p_priv)::text;
  perform vault.create_secret(txt, 'med_avisos_vapid', 'Llaves VAPID de avisos (med)');
  return txt::jsonb;
end $$;

-- Limpieza diaria (la corre el reloj): suscripciones sin abrir la app en 60 días y avisos de hace más de 3 horas.
create or replace function public.med_avisos_limpiar() returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.med_avisos_sub s where s.actualizado < now() - interval '60 days';
  delete from public.med_avisos_cola c where c.at < now() - interval '3 hours';
end $$;

-- 5) Permisos ------------------------------------------------------------------------------------------------------
revoke all on function public.med_avisos_guardar(text, jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.med_avisos_borrar(text) from public, anon, authenticated;
revoke all on function public.med_avisos_tomar(int) from public, anon, authenticated;
revoke all on function public.med_avisos_hecho(jsonb, text[]) from public, anon, authenticated;
revoke all on function public.med_avisos_reloj_ok(text) from public, anon, authenticated;
revoke all on function public.med_avisos_llaves(text, text) from public, anon, authenticated;
revoke all on function public.med_avisos_limpiar() from public, anon, authenticated, service_role;
grant execute on function public.med_avisos_guardar(text, jsonb, jsonb) to anon, authenticated;
grant execute on function public.med_avisos_borrar(text) to anon, authenticated;
grant execute on function public.med_avisos_tomar(int) to service_role;
grant execute on function public.med_avisos_hecho(jsonb, text[]) to service_role;
grant execute on function public.med_avisos_reloj_ok(text) to service_role;
grant execute on function public.med_avisos_llaves(text, text) to service_role;
-- med_avisos_limpiar no tiene permiso para nadie: la corre el reloj (pg_cron) como postgres.
