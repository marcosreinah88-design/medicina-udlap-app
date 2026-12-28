-- Maldades y apuestas en los retos, y la respuesta trae de una vez cómo va el reto. Una tabla nueva, cuatro columnas y funciones; no borra datos.

-- Maldades y apuestas: cartas que se ganan acertando y se juegan entre pregunta y pregunta.
alter table public.c_reto add column if not exists trampas boolean not null default true;         -- quien crea el reto las puede quitar en la sala
alter table public.c_reto_jugador add column if not exists mano text[] not null default '{}';    -- cartas sin jugar (a lo más 2)
alter table public.c_reto_jugador add column if not exists apuesta int not null default 0;       -- % de sus puntos que apostó en la siguiente
alter table public.c_reto_jugador add column if not exists aposto int;                           -- cuánto ganó o perdió apostando en la pregunta que acaba de cerrar
-- de y a son el id de la persona, o rival1 a rival4. i = la pregunta en la que hace efecto. Una carta por pregunta.
create table if not exists public.c_reto_jugada (
  reto uuid not null references public.c_reto(id) on delete cascade,
  i int not null,
  de text not null,
  a text not null,
  tipo text not null check (tipo in ('niebla', 'hielo', 'tinta', 'revoltijo', 'escudo', 'doble')),
  primary key (reto, i, de)
);
alter table public.c_reto_jugada enable row level security;

-- Cierra una pregunta del reto: quien no contestó pierde la racha de aciertos seguidos.
create or replace function public.c_cierra(rid uuid, q_i int) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.c_reto; total int; juega_a boolean; rivales_n int; gente int; peor int;
begin
  update public.c_reto_jugador j set seguidas = 0
  where j.reto = rid and not exists (
    select 1 from public.c_reto_resp x where x.reto = rid and x.i = q_i and x.persona = j.persona
  );
  select * into r from public.c_reto where id = rid;
  total := cardinality(r.preguntas);
  juega_a := r.trampas and public.c_reto_es_apuesta(q_i, total);
  -- Apuesta: se gana o se pierde ese tanto de lo que traía antes de la pregunta (con un mínimo de 400, para que quien va en cero también pueda).
  update public.c_reto_jugador j
  set aposto = z.v, puntos = greatest(0, j.puntos + coalesce(z.v, 0)), apuesta = 0
  from (
    select k.persona, case when juega_a and k.apuesta > 0 then
      round(greatest(k.puntos - coalesce(x.puntos, 0), 400) * k.apuesta / 100.0)::int * case when coalesce(x.ok, false) then 1 else -1 end end v
    from public.c_reto_jugador k
    left join public.c_reto_resp x on x.reto = k.reto and x.i = q_i and x.persona = k.persona
    where k.reto = rid
  ) z
  where j.reto = rid and j.persona = z.persona;
  -- Los rivales automáticos suman aquí, con la misma regla de puntos que las personas. En la apuesta arriesgan 25 %, o 50 % los difíciles.
  update public.c_reto q set rivales = (
    select jsonb_agg(v.e || jsonb_build_object(
      'puntos', greatest(0, (v.e->>'puntos')::int
        + case when j.ok then 500 + round(500 * (1 - j.frac))::int + least((v.e->>'seguidas')::int * 100, 300) else 0 end
        + case when juega_a then round(greatest((v.e->>'puntos')::int, 400) * case (v.e->>'nivel')::int when 3 then 0.5 else 0.25 end)::int * case when j.ok then 1 else -1 end else 0 end),
      'seguidas', case when j.ok then (v.e->>'seguidas')::int + 1 else 0 end,
      'mejor', greatest((v.e->>'mejor')::int, case when j.ok then (v.e->>'seguidas')::int + 1 else 0 end)) order by v.n)
    from jsonb_array_elements(q.rivales) with ordinality v(e, n),
      lateral public.c_rival_juega(v.e, q_i, q.preguntas[q_i + 1]) j)
  where q.id = rid and jsonb_array_length(q.rivales) > 0;
  -- Reparte cartas a quien acertó, y a quien va en último aunque falle. En la última pregunta ya no: no habría dónde usarlas.
  if r.trampas and q_i + 1 < total then
    select jsonb_array_length(q.rivales) into rivales_n from public.c_reto q where q.id = rid;
    select count(*) into gente from public.c_reto_jugador j where j.reto = rid and j.activo;
    select min(t.p) into peor from (
      select j.puntos p from public.c_reto_jugador j where j.reto = rid and j.activo
      union all select (v.e->>'puntos')::int from public.c_reto q, lateral jsonb_array_elements(q.rivales) v(e) where q.id = rid) t;
    update public.c_reto_jugador j set mano = j.mano || c.tipo
    from (
      select k.persona, case when gente + rivales_n < 2 then 'doble'
        else (array['niebla', 'hielo', 'tinta', 'revoltijo', 'niebla', 'hielo', 'tinta', 'revoltijo', 'escudo', 'doble'])[1 + get_byte(sha256(convert_to(rid::text || k.persona::text || q_i, 'UTF8')), 0) % 10] end tipo
      from public.c_reto_jugador k where k.reto = rid
    ) c
    where j.reto = rid and j.persona = c.persona and j.activo and cardinality(j.mano) < 2
      and (exists (select 1 from public.c_reto_resp x where x.reto = rid and x.i = q_i and x.persona = j.persona and x.ok)
        or (gente + rivales_n >= 2 and j.puntos = peor));
  end if;
end $$;

-- ¿La pregunta i es de apuesta? Siempre la última; en los retos de 8 o 12, también la de en medio.
create or replace function public.c_reto_es_apuesta(i int, total int) returns boolean
language sql immutable set search_path = '' as $$
  select i = total - 1 or (total >= 8 and i = total / 2)
$$;

-- Tiempo extra del resultado cuando la que sigue es de apuesta, para decidir sin dejar de leer la explicación.
create or replace function public.c_reto_extra(r public.c_reto) returns int
language sql immutable set search_path = '' as $$
  select case when r.trampas and r.fase = 'resultado' and public.c_reto_es_apuesta(r.i + 1, cardinality(r.preguntas)) then 5000 else 0 end
$$;

-- A quién le cae cada maldad en la pregunta q_i. Quien se puso escudo la devuelve a quien se la echó.
create or replace function public.c_reto_golpes(rid uuid, q_i int) returns table (de text, a text, tipo text, rebote boolean)
language sql security definer set search_path = '' stable as $$
  select m.de, case when e.de is null then m.a else m.de end, m.tipo, e.de is not null
  from public.c_reto_jugada m
  left join public.c_reto_jugada e on e.reto = m.reto and e.i = m.i and e.de = m.a and e.tipo = 'escudo'
  where m.reto = rid and m.i = q_i and m.tipo not in ('escudo', 'doble')
$$;

-- Antes de la pregunta q_i: los rivales automáticos que acertaron la anterior a veces echan una maldad (casi siempre a quien va ganando),
-- y a los rivales que les cayó una se les marca, para que tarden más en contestar.
create or replace function public.c_rivales_traman(rid uuid, q_i int) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.c_reto; v record; b bytea; victima text;
begin
  select * into r from public.c_reto where id = rid;
  if not r.trampas then return; end if;
  for v in select x.e, x.n from jsonb_array_elements(r.rivales) with ordinality x(e, n) loop
    b := sha256(convert_to((v.e->>'semilla') || ':maldad:' || q_i, 'UTF8'));
    continue when get_byte(b, 0) >= 110 or not (select j.ok from public.c_rival_juega(v.e, q_i - 1, r.preguntas[q_i]) j);
    select t.id into victima from (
      select j.persona::text id, j.puntos from public.c_reto_jugador j where j.reto = rid and j.activo
      union all
      select 'rival' || x.n, (x.e->>'puntos')::int from jsonb_array_elements(r.rivales) with ordinality x(e, n) where x.n <> v.n) t
    where (select count(*) from public.c_reto_jugada m where m.reto = rid and m.i = q_i and m.a = t.id and m.tipo not in ('escudo', 'doble')) < 2
    order by case when get_byte(b, 1) < 150 then -t.puntos else 0 end, sha256(convert_to(t.id || (v.e->>'semilla') || q_i, 'UTF8')) limit 1;
    if victima is not null then
      insert into public.c_reto_jugada (reto, i, de, a, tipo)
      values (rid, q_i, 'rival' || v.n, victima, (array['niebla', 'hielo', 'tinta', 'revoltijo'])[1 + get_byte(b, 2) % 4]) on conflict do nothing;
    end if;
  end loop;
  update public.c_reto q set rivales = (
    select jsonb_agg(case when exists (select 1 from public.c_reto_golpes(rid, q_i) g where g.a = 'rival' || x.n)
      then x.e || jsonb_build_object('golpe', q_i) else x.e end order by x.n)
    from jsonb_array_elements(q.rivales) with ordinality x(e, n))
  where q.id = rid and jsonb_array_length(q.rivales) > 0;
end $$;

-- Qué contesta un rival automático en la pregunta q_i y cuándo (frac = parte del tiempo que tarda).
-- Sale de su semilla, que nunca viaja: siempre da lo mismo y no hay que guardarlo ni correr nada aparte.
create or replace function public.c_rival_juega(rival jsonb, q_i int, preg text) returns table (opcion int, ok boolean, frac double precision)
language sql security definer set search_path = '' stable as $$
  select case when z.ok then q.correcta else (q.correcta + 1 + get_byte(z.b, 4) % (z.n - 1)) % z.n end,
    z.ok,
    least(0.95, case z.nivel when 1 then 0.35 + 0.5 * z.t when 2 then 0.22 + 0.43 * z.t else 0.12 + 0.33 * z.t end
      + case when (rival->>'golpe')::int = q_i then 0.2 else 0 end)
  from public.c_pregunta q, lateral (
    select y.*, y.a < case y.nivel when 1 then 0.45 when 2 then 0.65 else 0.85 end ok
    from (
      select x.b, (rival->>'nivel')::int nivel, jsonb_array_length(q.opciones) n,
        (get_byte(x.b, 0) * 256 + get_byte(x.b, 1)) / 65536.0::double precision a,
        (get_byte(x.b, 2) * 256 + get_byte(x.b, 3)) / 65536.0::double precision t
      from (select sha256(convert_to((rival->>'semilla') || ':' || q_i, 'UTF8')) b) x
    ) y
  ) z
  where q.id = preg
$$;

create or replace function public.c_avanza(rid uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  r public.c_reto;
  ahora timestamptz;
  dur int;
  nxt timestamptz;
  n_jug int;
  n_falta int;
  ultimo timestamptz;
begin
  select * into r from public.c_reto where id = rid for update;
  if not found then
    return;
  end if;
  loop
    exit when r.fase not in ('cuenta', 'pregunta', 'resultado');
    ahora := clock_timestamp();
    if r.fase = 'pregunta' then
      -- Solo se espera a quien sigue activo y llamó a c_reto hace 10 s o menos.
      select count(*), count(*) filter (where not exists (
          select 1 from public.c_reto_resp x where x.reto = rid and x.i = r.i and x.persona = j.persona))
        into n_jug, n_falta
      from public.c_reto_jugador j
      where j.reto = rid and j.activo and j.visto > ahora - interval '10 seconds';
      if n_jug > 0 and n_falta = 0 then
        -- Todos los que se esperan contestaron: resultado en cuanto llegó la última respuesta.
        select max(x.ts) into ultimo from public.c_reto_resp x where x.reto = rid and x.i = r.i;
        nxt := greatest(coalesce(ultimo, r.desde), r.desde);
        if jsonb_array_length(r.rivales) > 0 then
          -- A los rivales automáticos se les espera a lo más 1.5 s: la persona no se queda mirando.
          dur := public.c_reto_dura(r.fase, r.preguntas, r.i);
          select least(nxt + interval '1500 milliseconds', greatest(nxt, max(public.c_rival_hora(r.desde, dur, j.frac)))) into nxt
          from jsonb_array_elements(r.rivales) v(e), lateral public.c_rival_juega(v.e, r.i, r.preguntas[r.i + 1]) j;
          exit when ahora < nxt;
        end if;
        perform public.c_cierra(rid, r.i);
        update public.c_reto set fase = 'resultado', desde = nxt where id = rid;
        select * into r from public.c_reto where id = rid;
        continue;
      end if;
    end if;
    dur := public.c_reto_dura(r.fase, r.preguntas, r.i) + public.c_reto_extra(r);
    if dur is null then dur := 20000; end if;
    nxt := r.desde + make_interval(secs => dur / 1000.0);
    exit when ahora < nxt;
    if r.fase = 'cuenta' then
      update public.c_reto set fase = 'pregunta', desde = nxt, i = 0 where id = rid;
    elsif r.fase = 'pregunta' then
      perform public.c_cierra(rid, r.i);
      update public.c_reto set fase = 'resultado', desde = nxt where id = rid;
    else
      if r.i + 1 < cardinality(r.preguntas) then
        perform public.c_rivales_traman(rid, r.i + 1);
        update public.c_reto set fase = 'pregunta', desde = nxt, i = r.i + 1 where id = rid;
      else
        update public.c_reto set fase = 'fin', desde = nxt where id = rid;
        perform public.c_premia(rid);
      end if;
    end if;
    select * into r from public.c_reto where id = rid;
  end loop;
end $$;

-- Estado del reto para una jugadora/jugador. Los puntos de la pregunta en curso no se muestran hasta resultado.
create or replace function public.c_reto_estado(rid uuid, yo_id uuid) returns jsonb
language plpgsql security definer set search_path = '' stable as $$
declare
  r public.c_reto;
  qq public.c_pregunta;
  dur int;
  quedan bigint;
  mia int;
  gane int := 0;
  reparto jsonb := null;
  jugs jsonb;
  ahora timestamptz := clock_timestamp();
  ms_desde bigint;
  abre int;
  yoj public.c_reto_jugador;
  dur_q int;
begin
  select * into r from public.c_reto where id = rid;
  if r.fase = 'pregunta' then dur_q := public.c_reto_dura(r.fase, r.preguntas, r.i); end if;
  select * into yoj from public.c_reto_jugador where reto = rid and persona = yo_id;
  ms_desde := floor(extract(epoch from r.desde) * 1000)::bigint;
  abre := case when r.fase = 'pregunta' then public.c_reto_ms('abre') when r.fase = 'resultado' then public.c_reto_ms('revela') else 0 end;
  dur := public.c_reto_dura(r.fase, r.preguntas, r.i) + public.c_reto_extra(r);
  if dur is null and r.fase in ('pregunta', 'resultado') then dur := 20000; end if;
  if dur is not null then
    quedan := greatest(0, floor(extract(epoch from (r.desde + make_interval(secs => dur / 1000.0) - ahora)) * 1000))::bigint;
    if r.fase = 'pregunta' then
      dur := dur - public.c_reto_ms('abre') - public.c_reto_ms('gracia');
      quedan := least(dur, greatest(0, quedan - public.c_reto_ms('gracia')));
    end if;
  end if;
  if r.fase in ('pregunta', 'resultado') then
    select * into qq from public.c_pregunta where id = r.preguntas[r.i + 1];
  end if;
  select x.opcion into mia from public.c_reto_resp x where x.reto = rid and x.i = r.i and x.persona = yo_id;
  if r.fase = 'resultado' then
    gane := coalesce((select x.puntos from public.c_reto_resp x where x.reto = rid and x.i = r.i and x.persona = yo_id), 0);
    -- El reparto revela qué eligió cada quien: solo con 5 o más respuestas de personas, o si juega una sola contra rivales automáticos.
    if (select count(*) from public.c_reto_resp x where x.reto = rid and x.i = r.i) >= 5
      or (jsonb_array_length(r.rivales) > 0 and (select count(*) from public.c_reto_jugador j where j.reto = rid) = 1) then
      select coalesce(jsonb_agg(coalesce(c.n, 0) order by g.idx), '[]'::jsonb) into reparto
      from generate_series(0, coalesce(jsonb_array_length(qq.opciones), 0) - 1) g(idx)
      left join (
        select t.opcion, count(*) n from (
          select x.opcion from public.c_reto_resp x where x.reto = rid and x.i = r.i
          union all
          select j.opcion from jsonb_array_elements(r.rivales) v(e), lateral public.c_rival_juega(v.e, r.i, r.preguntas[r.i + 1]) j
        ) t group by t.opcion
      ) c on c.opcion = g.idx;
    end if;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', s.id, 'apodo', s.apodo, 'avatar', s.avatar, 'puntos', s.shown,
      'lugar', s.lugar, 'yo', s.persona is not distinct from yo_id, 'contesto', s.contesto, 'activo', s.activo, 'enlinea', s.enlinea, 'reac', s.reac)
      || case when s.persona is null then '{"rival": true}'::jsonb else jsonb_build_object('nivel', public.c_nivel(public.c_xp(s.persona))) end
    order by s.lugar, s.apodo), '[]'::jsonb) into jugs
  from (
    select b.id, b.persona, b.apodo, b.avatar, b.shown, b.contesto, b.activo, b.enlinea, b.reac,
      rank() over (order by b.shown desc) lugar
    from (
      select q.id::text id, j.persona, q.apodo, q.avatar,
        j.puntos - (case when r.fase = 'pregunta' then coalesce(x.puntos, 0) else 0 end) shown,
        x.persona is not null contesto,
        j.activo,
        j.visto > ahora - interval '10 seconds' enlinea,
        case when j.reac_ts > ahora - interval '5 seconds'
          then jsonb_build_array(j.reac, floor(extract(epoch from j.reac_ts) * 1000)::bigint) end reac
      from public.c_reto_jugador j
      join public.c_persona q on q.id = j.persona
      left join public.c_reto_resp x on x.reto = j.reto and x.persona = j.persona and x.i = r.i
      where j.reto = rid
      union all
      select 'rival' || v.n, null, v.e->>'apodo', (v.e->>'avatar')::int, (v.e->>'puntos')::int,
        r.fase = 'resultado' or coalesce(ahora >= public.c_rival_hora(r.desde, dur_q, k.frac), false),
        true, true, null
      from jsonb_array_elements(r.rivales) with ordinality v(e, n)
      left join lateral public.c_rival_juega(v.e, r.i, r.preguntas[r.i + 1]) k on r.fase = 'pregunta'
    ) b
  ) s;
  return jsonb_build_object(
    'fase', r.fase,
    'i', r.i,
    'total', cardinality(r.preguntas),
    'tema', r.tema,
    'tema_nombre', coalesce((select t.nombre from public.c_tema t where t.id = r.tema), (select b.titulo from public.c_banco b where b.id = r.banco)),
    'banco', r.banco,
    'solo', exists (select 1 from public.c_banco b where b.id = r.banco and (b.bloqueado or not b.propio)),
    'creador', r.creador = yo_id,
    'rivales', jsonb_array_length(r.rivales),
    'rivales_nivel', (r.rivales->0->>'nivel')::int,
    'quedan_ms', quedan,
    'dura_ms', dur,
    -- Hora del servidor (ms): con ella cada aparato pone su reloj y todos cambian a la vez.
    'ahora', floor(extract(epoch from clock_timestamp()) * 1000)::bigint,
    'desde', ms_desde,
    'abre', ms_desde + abre,
    'cierra', case when r.fase = 'pregunta' then ms_desde + abre + dur when dur is not null then ms_desde + dur end,
    'sigue', case when r.fase = 'pregunta' then ms_desde + abre + dur + public.c_reto_ms('gracia') when dur is not null then ms_desde + dur end,
    'mis', case when r.fase in ('resultado', 'fin') then jsonb_build_object(
      'aciertos', (select count(*) from public.c_reto_resp x where x.reto = rid and x.persona = yo_id and x.ok),
      'racha', yoj.seguidas, 'mejor', yoj.mejor, 'aposto', yoj.aposto)
      || case when r.fase = 'fin' then jsonb_build_object('xp', yoj.xp, 'xp_total', public.c_xp(yo_id)) else '{}'::jsonb end end,
    'jugadores', jugs,
    'pregunta', case when qq.id is not null then jsonb_build_object('texto', qq.texto, 'opciones', qq.opciones, 'pista', public.c_pista(qq.texto, qq.tema)) end,
    'mia', mia,
    'correcta', case when r.fase = 'resultado' then qq.correcta end,
    'porque', case when r.fase = 'resultado' then qq.porque end,
    'reparto', case when r.fase = 'resultado' then reparto end,
    'gane', case when r.fase = 'resultado' then gane end,
    'trampas', r.trampas,
    'apuesta', r.trampas and r.fase in ('pregunta', 'resultado') and public.c_reto_es_apuesta(r.i, cardinality(r.preguntas)),
    'apostado', yoj.apuesta
  ) || case
    when not r.trampas then '{}'::jsonb
    -- Entre preguntas: mis cartas, lo que ya jugué y si la que sigue es de apuesta. Lo que traman los demás no se dice.
    when r.fase = 'resultado' and r.i + 1 < cardinality(r.preguntas) then jsonb_build_object('mano', to_jsonb(yoj.mano),
      'jugada', (select jsonb_build_object('tipo', m.tipo, 'a', m.a) from public.c_reto_jugada m where m.reto = rid and m.i = r.i + 1 and m.de = yo_id::text),
      'sigue_apuesta', public.c_reto_es_apuesta(r.i + 1, cardinality(r.preguntas)))
    -- En la pregunta: a quién le cayó qué (lo ven todos) y, solo para mí, mi escudo o mi doble.
    when r.fase = 'pregunta' then jsonb_build_object('mano', to_jsonb(yoj.mano),
      'golpes', (select coalesce(jsonb_agg(jsonb_build_object('de', g.de, 'a', g.a, 'tipo', g.tipo, 'rebote', g.rebote) order by g.de), '[]'::jsonb) from public.c_reto_golpes(rid, r.i) g),
      'mia_carta', (select m.tipo from public.c_reto_jugada m where m.reto = rid and m.i = r.i and m.de = yo_id::text and m.tipo in ('escudo', 'doble')))
    else '{}'::jsonb end;
end $$;

-- Quién puede usarlo: publico (sí o no), personas (lista completa de con quién se comparte), llave ('nueva' o 'no').
-- La primera vez hay que declarar que es material propio (propio: true) y poner la fuente. Público pide al menos 5 preguntas.
create or replace function public.c_banco_compartir(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; b public.c_banco; pub boolean; ids uuid[]; lla text; abre boolean;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  b := public.c_banco_mio(p->'id', yo.id);
  pub := b.publico;
  lla := b.llave;
  if not public.c_vacio(p->'publico') then
    pub := public.c_bool(p->'publico');
  end if;
  if not public.c_vacio(p->'llave') then
    if p->>'llave' not in ('nueva', 'no') then
      perform public.c_falla('datos');
    end if;
    lla := case when p->>'llave' = 'nueva' then public.c_codigo() end;
  end if;
  if not public.c_vacio(p->'personas') then
    if jsonb_typeof(p->'personas') <> 'array' or jsonb_array_length(p->'personas') > 200 then
      perform public.c_falla('datos');
    end if;
    select coalesce(array_agg(public.c_uuid(e.value)), '{}') into ids from jsonb_array_elements(p->'personas') e(value);
  end if;
  abre := (pub and not b.publico) or coalesce(p->>'llave' = 'nueva', false) or cardinality(ids) > 0;
  if abre then
    if b.bloqueado then
      perform public.c_falla('permiso');
    end if;
    if not b.propio and p->'propio' is distinct from 'true'::jsonb then
      perform public.c_falla('datos');
    end if;
    if b.fuente = '' or (pub and (select count(*) from public.c_pregunta where banco = b.id) < 5) then
      perform public.c_falla('datos');
    end if;
  end if;
  update public.c_banco set publico = pub, llave = lla, propio = propio or abre where id = b.id;
  if ids is not null then
    -- Solo se agrega a gente del grupo; quien entró por link se conserva mientras siga en la lista.
    update public.c_banco_acceso set directo = false where banco = b.id and not persona = any(ids);
    update public.c_banco_acceso set directo = true where banco = b.id and persona = any(ids);
    insert into public.c_banco_acceso (banco, persona, directo)
    select b.id, q.id, true from public.c_persona q where q.id = any(ids) and q.grupo = yo.grupo and q.id <> yo.id
    on conflict (banco, persona) do nothing;
  end if;
  return jsonb_build_object('publico', pub, 'llave', lla);
end $$;

create or replace function public.c_reto_responder(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  yo public.c_persona;
  r public.c_reto;
  rid uuid;
  ii int;
  op int;
  qq public.c_pregunta;
  jug public.c_reto_jugador;
  ok boolean;
  pts int := 0;
  dur numeric;
  restante double precision;
  toque timestamptz;
  antes int;
  base int;
  bonus int;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  rid := public.c_uuid(p->'reto');
  ii := public.c_ent(p->'i', 0, 29);
  op := public.c_ent(p->'opcion', 0, 9);
  -- La hora del toque la dice el aparato y se le creen hasta 1.5 s, para que la red lenta no quite puntos.
  -- Aceptado: quien altere la página ganaría a lo más 38 puntos por pregunta acertada.
  toque := clock_timestamp();
  if jsonb_typeof(p->'t') = 'number' and (p->>'t') ~ '^[0-9]{12,14}$' then
    toque := least(toque, greatest(toque - interval '1500 milliseconds', to_timestamp((p->>'t')::numeric / 1000.0)));
  end if;
  select * into r from public.c_reto where id = rid for update;
  if not found or r.grupo <> yo.grupo then
    perform public.c_falla('no_existe');
  end if;
  -- El mismo envío repetido (se cortó la red y el aparato reintentó): ya cuenta, no es error.
  select x.opcion into antes from public.c_reto_resp x where x.reto = rid and x.i = ii and x.persona = yo.id;
  if antes is not null and antes = op and jsonb_typeof(p->'t') = 'number' then
    return jsonb_build_object('repetida', true);
  end if;
  perform public.c_avanza(rid);
  select * into r from public.c_reto where id = rid;
  select * into jug from public.c_reto_jugador where reto = rid and persona = yo.id;
  if not found then
    perform public.c_falla('no_existe');
  end if;
  -- Quien ya salió de la partida no contesta.
  if not jug.activo then
    perform public.c_falla('datos');
  end if;
  -- Tarde (la fase ya cambió en c_avanza), otra pregunta o repetida: datos.
  if r.fase <> 'pregunta' or ii <> r.i then
    perform public.c_falla('datos');
  end if;
  if exists (select 1 from public.c_reto_resp where reto = rid and i = ii and persona = yo.id) then
    perform public.c_falla('datos');
  end if;
  select * into qq from public.c_pregunta where id = r.preguntas[r.i + 1];
  if qq.id is null or op >= jsonb_array_length(qq.opciones) then
    perform public.c_falla('datos');
  end if;
  ok := op = qq.correcta;
  if ok then
    dur := (public.c_reto_dura('pregunta', r.preguntas, r.i) - public.c_reto_ms('abre') - public.c_reto_ms('gracia')) / 1000.0;
    restante := least(dur, greatest(0, extract(epoch from (r.desde + make_interval(secs => dur + public.c_reto_ms('abre') / 1000.0) - toque))));
    base := 500 + round(500 * restante / dur)::int;
    bonus := least(jug.seguidas * 100, 300);
    pts := base + bonus;
    if exists (select 1 from public.c_reto_jugada m where m.reto = rid and m.i = ii and m.de = yo.id::text and m.tipo = 'doble') then pts := pts * 2; end if;
  end if;
  insert into public.c_reto_resp (reto, i, persona, opcion, ok, puntos, ts)
  values (rid, ii, yo.id, op, ok, pts, clock_timestamp());
  update public.c_reto_jugador
  set puntos = puntos + pts, seguidas = case when ok then seguidas + 1 else 0 end,
      mejor = greatest(mejor, case when ok then seguidas + 1 else 0 end)
  where reto = rid and persona = yo.id;
  -- Cuenta para las fallas del grupo (primer intento), sin puntos de práctica.
  perform public.c_anota(yo.id, qq.id, ok, false);
  -- Devuelve cómo va el reto: el aparato no tiene que preguntar otra vez.
  update public.c_reto_jugador set visto = clock_timestamp() where reto = rid and persona = yo.id;
  perform public.c_avanza(rid);
  return public.c_reto_estado(rid, yo.id) - 'pregunta';
end $$;

-- Quien creó el reto quita o pone las maldades y apuestas mientras está en la sala.
create or replace function public.c_reto_trampas(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; r public.c_reto; rid uuid;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  rid := public.c_uuid(p->'reto');
  if jsonb_typeof(p->'si') is distinct from 'boolean' then perform public.c_falla('datos'); end if;
  select * into r from public.c_reto where id = rid for update;
  if not found or r.grupo <> yo.grupo or r.fase <> 'sala' then perform public.c_falla('no_existe'); end if;
  if r.creador <> yo.id then perform public.c_falla('permiso'); end if;
  update public.c_reto set trampas = (p->'si')::boolean where id = rid;
  return '{}'::jsonb;
end $$;

-- Lo común de jugar una carta o apostar: solo entre preguntas, alguien que sigue en la partida, y con otra pregunta por venir.
create or replace function public.c_reto_turno(p jsonb, yo public.c_persona) returns public.c_reto
language plpgsql security definer set search_path = '' as $$
declare r public.c_reto; rid uuid := public.c_uuid(p->'reto');
begin
  select * into r from public.c_reto where id = rid for update;
  if not found or r.grupo <> yo.grupo then perform public.c_falla('no_existe'); end if;
  if not exists (select 1 from public.c_reto_jugador j where j.reto = rid and j.persona = yo.id and j.activo) then perform public.c_falla('no_existe'); end if;
  perform public.c_avanza(rid);
  select * into r from public.c_reto where id = rid;
  if not r.trampas or r.fase <> 'resultado' or r.i + 1 >= cardinality(r.preguntas) then perform public.c_falla('datos'); end if;
  return r;
end $$;

-- Juega una carta de la mano: escudo y doble son para quien la juega; las demás van contra otra persona o un rival automático.
create or replace function public.c_reto_carta(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; r public.c_reto; carta text; contra text; m text[];
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  r := public.c_reto_turno(p, yo);
  carta := case when jsonb_typeof(p->'carta') = 'string' then p->>'carta' end;
  select j.mano into m from public.c_reto_jugador j where j.reto = r.id and j.persona = yo.id;
  if carta is null or not (carta = any (m)) then perform public.c_falla('datos'); end if;
  if exists (select 1 from public.c_reto_jugada x where x.reto = r.id and x.i = r.i + 1 and x.de = yo.id::text) then perform public.c_falla('datos'); end if;
  if carta in ('escudo', 'doble') then
    contra := yo.id::text;
  else
    contra := case when jsonb_typeof(p->'a') = 'string' then p->>'a' end;
    if contra is null or contra = yo.id::text or not (
        exists (select 1 from public.c_reto_jugador j where j.reto = r.id and j.activo and j.persona::text = contra)
        or exists (select 1 from generate_series(1, jsonb_array_length(r.rivales)) g(n) where 'rival' || g.n = contra)) then
      perform public.c_falla('datos');
    end if;
    -- A nadie le caen más de dos a la vez.
    if (select count(*) from public.c_reto_jugada x where x.reto = r.id and x.i = r.i + 1 and x.a = contra and x.tipo not in ('escudo', 'doble')) >= 2 then
      perform public.c_falla('tope');
    end if;
  end if;
  insert into public.c_reto_jugada (reto, i, de, a, tipo) values (r.id, r.i + 1, yo.id::text, contra, carta);
  update public.c_reto_jugador j set mano = m[1:array_position(m, carta) - 1] || m[array_position(m, carta) + 1:]
  where j.reto = r.id and j.persona = yo.id;
  return public.c_reto_estado(r.id, yo.id) - 'pregunta';
end $$;

-- Apuesta para la pregunta que sigue: 0, 25, 50 o 100 % de los puntos. Se puede cambiar hasta que empiece.
create or replace function public.c_reto_apostar(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; r public.c_reto; pct int;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  pct := public.c_ent(p->'pct', 0, 100);
  if pct not in (0, 25, 50, 100) then perform public.c_falla('datos'); end if;
  r := public.c_reto_turno(p, yo);
  if not public.c_reto_es_apuesta(r.i + 1, cardinality(r.preguntas)) then perform public.c_falla('datos'); end if;
  update public.c_reto_jugador set apuesta = pct where reto = r.id and persona = yo.id;
  return public.c_reto_estado(r.id, yo.id) - 'pregunta';
end $$;

revoke all on public.c_grupo, public.c_persona, public.c_tema, public.c_aporte, public.c_pregunta,
  public.c_respuesta, public.c_tarjeta, public.c_puntos, public.c_reto, public.c_reto_jugador,
  public.c_reto_resp, public.c_banco, public.c_banco_acceso, public.c_banco_reporte from public;

-- Supabase da EXECUTE a anon y authenticated en funciones nuevas de public: se quita de forma explícita.
-- Solo las de la lista publicas quedan llamables, y solo por anon.
do $$
declare
  rol text;
  fn record;
  publicas text[] := array[
    'c_entrar', 'c_estado', 'c_practica', 'c_responder', 'c_subir', 'c_aporte', 'c_pendientes',
    'c_revisar', 'c_borrar_aporte', 'c_personas', 'c_rol', 'c_tarjetas_guardar', 'c_tarjetas',
    'c_tarjeta_repaso', 'c_tarjeta_borrar', 'c_salir', 'c_avatar', 'c_liga', 'c_reto_crear',
    'c_reto_unir', 'c_reto_empezar', 'c_reto', 'c_reto_responder', 'c_reto_salir', 'c_reto_reaccion',
    'c_reto_rivales', 'c_reto_trampas', 'c_reto_carta', 'c_reto_apostar', 'c_nueva_invitacion', 'c_quitar_persona',
    'c_bancos', 'c_banco', 'c_banco_guardar', 'c_banco_preguntas', 'c_banco_quitar_pregunta',
    'c_banco_compartir', 'c_banco_seguir', 'c_banco_reportar', 'c_banco_retirar', 'c_banco_borrar'];
begin
  for fn in
    select p.oid::regprocedure as firma, p.proname
    from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'c\_%'
  loop
    execute format('revoke all on function %s from public', fn.firma);
    foreach rol in array array['anon', 'authenticated'] loop
      if exists (select 1 from pg_roles where rolname = rol) then
        execute format('revoke all on function %s from %I', fn.firma, rol);
      end if;
    end loop;
  end loop;

  foreach rol in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = rol) then
      execute format('revoke all on public.c_grupo, public.c_persona, public.c_tema, public.c_aporte, public.c_pregunta, public.c_respuesta, public.c_tarjeta, public.c_puntos, public.c_reto, public.c_reto_jugador, public.c_reto_resp, public.c_reto_jugada, public.c_banco, public.c_banco_acceso, public.c_banco_reporte from %I', rol);
    end if;
  end loop;

  if exists (select 1 from pg_roles where rolname = 'anon') then
    for fn in
      select p.oid::regprocedure as firma, p.proname
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname::text = any(publicas)
    loop
      execute format('grant execute on function %s to anon', fn.firma);
    end loop;
  end if;
end $$;
