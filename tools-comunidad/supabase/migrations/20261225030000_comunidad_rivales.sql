-- Rivales automáticos en el reto en vivo, personaje propio y niveles.
-- No borra datos: tres columnas nuevas, un límite más amplio y funciones.

alter table public.c_reto add column if not exists rivales jsonb not null default '[]'::jsonb; -- rivales automáticos: [{apodo, avatar, nivel, semilla, puntos, seguidas, mejor}]
-- Personaje en un número: animal (0 a 11) + 100 × fondo + 10 000 × cabeza + 1 000 000 × cara + 100 000 000 × cuello (web/personaje.js).
alter table public.c_persona drop constraint if exists c_persona_avatar_check;
alter table public.c_persona add constraint c_persona_avatar_check check (avatar between 0 and 999999999 and avatar % 100 <= 11);
alter table public.c_persona add column if not exists xp_reto int not null default 0;        -- experiencia de los retos (no cuenta para la liga)
alter table public.c_reto_jugador add column if not exists xp int not null default 0;        -- experiencia ganada en este reto

-- Experiencia = puntos de siempre + lo ganado en retos. Los niveles salen de ahí; no se guardan.
create or replace function public.c_xp(pers uuid) returns int
language sql security definer set search_path = '' stable as $$
  select (coalesce((select sum(c.puntos) from public.c_puntos c where c.persona = pers), 0)
    + coalesce((select q.xp_reto from public.c_persona q where q.id = pers), 0))::int
$$;

-- Nivel de 1 a 10. Los mismos topes están en web/personaje.js.
create or replace function public.c_nivel(xp int) returns int
language sql immutable set search_path = '' as $$
  select count(*)::int from unnest(array[0, 50, 150, 300, 550, 900, 1400, 2100, 3000, 4500]) t where xp >= t
$$;

-- ¿Este personaje solo usa lo que ya abrió ese nivel? Las piezas de cada parte se abren en orden (igual en web/personaje.js).
create or replace function public.c_avatar_ok(av int, nivel int) returns boolean
language sql immutable set search_path = '' as $$
  select av >= 0 and av % 100 <= 11
    and av / 100 % 100 <= 5 + (nivel - 1) * 2 / 3
    and av / 10000 % 100 <= 3 + (nivel - 1)
    and av / 1000000 % 100 <= 2 + nivel / 2
    and av / 100000000 <= 2 + (nivel - 1) / 2
$$;

-- Qué contesta un rival automático en la pregunta q_i y cuándo (frac = parte del tiempo que tarda).
-- Sale de su semilla, que nunca viaja: siempre da lo mismo y no hay que guardarlo ni correr nada aparte.
create or replace function public.c_rival_juega(rival jsonb, q_i int, preg text) returns table (opcion int, ok boolean, frac double precision)
language sql security definer set search_path = '' stable as $$
  select case when z.ok then q.correcta else (q.correcta + 1 + get_byte(z.b, 4) % (z.n - 1)) % z.n end,
    z.ok,
    case z.nivel when 1 then 0.35 + 0.5 * z.t when 2 then 0.22 + 0.43 * z.t else 0.12 + 0.33 * z.t end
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

-- Hora a la que contesta un rival automático.
create or replace function public.c_rival_hora(desde timestamptz, dura_ms int, frac double precision) returns timestamptz
language sql immutable set search_path = '' as $$
  select desde + make_interval(secs => (public.c_reto_ms('abre') + frac * (dura_ms - public.c_reto_ms('abre') - public.c_reto_ms('gracia'))) / 1000.0)
$$;

-- Cierra una pregunta del reto: quien no contestó pierde la racha de aciertos seguidos.
create or replace function public.c_cierra(rid uuid, q_i int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.c_reto_jugador j set seguidas = 0
  where j.reto = rid and not exists (
    select 1 from public.c_reto_resp x where x.reto = rid and x.i = q_i and x.persona = j.persona
  );
  -- Los rivales automáticos suman aquí, con la misma regla de puntos que las personas.
  update public.c_reto r set rivales = (
    select jsonb_agg(v.e || jsonb_build_object(
      'puntos', (v.e->>'puntos')::int + case when j.ok then 500 + round(500 * (1 - j.frac))::int + least((v.e->>'seguidas')::int * 100, 300) else 0 end,
      'seguidas', case when j.ok then (v.e->>'seguidas')::int + 1 else 0 end,
      'mejor', greatest((v.e->>'mejor')::int, case when j.ok then (v.e->>'seguidas')::int + 1 else 0 end)) order by v.n)
    from jsonb_array_elements(r.rivales) with ordinality v(e, n),
      lateral public.c_rival_juega(v.e, q_i, r.preguntas[q_i + 1]) j)
  where r.id = rid and jsonb_array_length(r.rivales) > 0;
end $$;

-- Al llegar a fin: 5 por jugar a todos; 20, 12 y 6 a los tres primeros (solo con 2 o más). Una sola vez.
create or replace function public.c_premia(rid uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare n int; autor uuid;
begin
  update public.c_reto set cerrado = true where id = rid and not cerrado;
  if not found then
    return;
  end if;
  select count(*) into n from public.c_reto_jugador where reto = rid;
  -- Si se jugó con un banco, su autor ya sabía las respuestas: solo gana los 5 por jugar.
  select b.persona into autor from public.c_reto r join public.c_banco b on b.id = r.banco where r.id = rid;
  -- Experiencia: 3 por acierto y 15, 9 o 5 por quedar entre los tres primeros. Aquí sí cuentan los rivales automáticos;
  -- en los puntos de la liga, no.
  with todos as (
    select j.persona, j.puntos from public.c_reto_jugador j where j.reto = rid
    union all
    select null, (v.e->>'puntos')::int from public.c_reto r, lateral jsonb_array_elements(r.rivales) v(e) where r.id = rid
  ), lugar as (
    select t.persona, t.puntos, rank() over (order by t.puntos desc) l, count(*) over () total from todos t
  )
  update public.c_reto_jugador j
  set xp = 3 * (select count(*) from public.c_reto_resp x where x.reto = rid and x.persona = j.persona and x.ok)
    + case when l.total < 2 or l.puntos = 0 then 0 when l.l = 1 then 15 when l.l = 2 then 9 when l.l = 3 then 5 else 0 end
  from lugar l where j.reto = rid and l.persona = j.persona and j.persona is distinct from autor;
  update public.c_persona q set xp_reto = q.xp_reto + j.xp from public.c_reto_jugador j where j.reto = rid and j.persona = q.id;
  insert into public.c_puntos (persona, dia, puntos)
  select j.persona, public.c_hoy(), 5 from public.c_reto_jugador j where j.reto = rid
  on conflict (persona, dia) do update set puntos = c_puntos.puntos + excluded.puntos;
  if n >= 2 then
    with top as (
      select j.persona, row_number() over (order by j.puntos desc, j.persona) rn
      from public.c_reto_jugador j where j.reto = rid and j.puntos > 0
    )
    insert into public.c_puntos (persona, dia, puntos)
    select t.persona, public.c_hoy(), case t.rn when 1 then 20 when 2 then 12 else 6 end
    from top t where t.rn <= 3 and t.persona is distinct from autor
    on conflict (persona, dia) do update set puntos = c_puntos.puntos + excluded.puntos;
  end if;
end $$;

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
    dur := public.c_reto_dura(r.fase, r.preguntas, r.i);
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
  dur := public.c_reto_dura(r.fase, r.preguntas, r.i);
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
      'racha', yoj.seguidas, 'mejor', yoj.mejor)
      || case when r.fase = 'fin' then jsonb_build_object('xp', yoj.xp, 'xp_total', public.c_xp(yo_id)) else '{}'::jsonb end end,
    'jugadores', jugs,
    'pregunta', case when qq.id is not null then jsonb_build_object('texto', qq.texto, 'opciones', qq.opciones, 'pista', public.c_pista(qq.texto, qq.tema)) end,
    'mia', mia,
    'correcta', case when r.fase = 'resultado' then qq.correcta end,
    'porque', case when r.fase = 'resultado' then qq.porque end,
    'reparto', case when r.fase = 'resultado' then reparto end,
    'gane', case when r.fase = 'resultado' then gane end
  );
end $$;

create or replace function public.c_estado(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  yo public.c_persona;
  g public.c_grupo;
  hoy date := public.c_hoy();
  lun date := public.c_lunes();
  temas jsonb;
  nuevos jsonb;
  liga jsonb;
  retos jsonb;
  nrev int;
  npers int;
  hoy_pts int;
  sem_pts int;
  racha int;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  select * into g from public.c_grupo where id = yo.grupo;
  select count(*) into npers from public.c_persona where grupo = yo.grupo;

  select coalesce(jsonb_agg(x.obj order by x.pct desc nulls last, x.orden), '[]'::jsonb) into temas
  from (
    select t.orden,
      case when coalesce(gr.personas, 0) >= 5 then round(100.0 * gr.fallas / gr.n)::int end as pct,
      jsonb_build_object(
        'id', t.id,
        'nombre', t.nombre,
        'grupo', case when coalesce(gr.personas, 0) >= 5 then round(100.0 * gr.fallas / gr.n)::int end,
        'personas', least(coalesce(gr.personas, 0), 5),
        'tu', case when coalesce(m.n, 0) > 0 then round(100.0 * m.fallas / m.n)::int end,
        'contestadas', coalesce(m.n, 0),
        'total', coalesce(tt.n, 0)) as obj
    from public.c_tema t
    left join (
      select pr.tema, count(*) n from public.c_pregunta pr
      where pr.grupo is null or pr.grupo = yo.grupo group by pr.tema
    ) tt on tt.tema = t.id
    left join (
      select pr.tema, count(*) n, count(*) filter (where not r.primera) fallas
      from public.c_respuesta r join public.c_pregunta pr on pr.id = r.pregunta
      where r.persona = yo.id group by pr.tema
    ) m on m.tema = t.id
    left join (
      select pr.tema, count(distinct r.persona) personas, count(*) n, count(*) filter (where not r.primera) fallas
      from public.c_respuesta r
      join public.c_pregunta pr on pr.id = r.pregunta
      join public.c_persona q on q.id = r.persona
      where q.grupo = yo.grupo group by pr.tema
    ) gr on gr.tema = t.id
    where t.materia = g.materia
  ) x;

  select coalesce(jsonb_agg(s.obj order by s.creado desc), '[]'::jsonb) into nuevos
  from (
    select a.creado, jsonb_build_object(
      'id', a.id, 'tipo', a.tipo, 'titulo', a.titulo, 'apodo', q.apodo, 'avatar', q.avatar,
      'estado', a.estado, 'mio', a.persona = yo.id, 'fuente', a.fuente) obj
    from public.c_aporte a join public.c_persona q on q.id = a.persona
    where a.grupo = yo.grupo and (a.estado = 'aprobado' or a.persona = yo.id)
    order by a.creado desc limit 20
  ) s;

  select count(*) into nrev from public.c_aporte a
  where a.grupo = yo.grupo and public.c_puede(yo, a);

  select coalesce(sum(c.puntos) filter (where c.dia = hoy), 0),
         coalesce(sum(c.puntos) filter (where c.dia >= lun), 0)
    into hoy_pts, sem_pts
  from public.c_puntos c where c.persona = yo.id;
  racha := public.c_racha(yo.id);

  select coalesce(jsonb_agg(s.obj order by s.pts desc, s.apodo), '[]'::jsonb) into liga
  from (
    select sum(c.puntos) pts, q.apodo, jsonb_build_object(
      'id', q.id, 'apodo', q.apodo, 'avatar', q.avatar,
      'puntos', sum(c.puntos), 'yo', q.id = yo.id, 'nivel', public.c_nivel(public.c_xp(q.id))) obj
    from public.c_persona q join public.c_puntos c on c.persona = q.id and c.dia >= lun
    where q.grupo = yo.grupo and q.liga
    group by q.id, q.apodo, q.avatar
    having sum(c.puntos) > 0
  ) s;

  select coalesce(jsonb_agg(s.obj order by s.creado desc), '[]'::jsonb) into retos
  from (
    select r.creado, jsonb_build_object(
      'id', r.id, 'tema', r.tema, 'banco', (select b.titulo from public.c_banco b where b.id = r.banco),
      'apodo', q.apodo, 'avatar', q.avatar, 'fase', r.fase,
      'jugadores', (select count(*) from public.c_reto_jugador j where j.reto = r.id)) obj
    from public.c_reto r join public.c_persona q on q.id = r.creador
    where r.grupo = yo.grupo and r.fase = 'sala'
      and r.creado > clock_timestamp() - interval '15 minutes' and public.c_reto_puede(r, yo.id)
  ) s;

  return jsonb_build_object(
    'yo', jsonb_build_object('id', yo.id, 'apodo', yo.apodo, 'rol', yo.rol, 'avatar', yo.avatar, 'en_liga', yo.liga,
      'xp', public.c_xp(yo.id), 'nivel', public.c_nivel(public.c_xp(yo.id))),
    'grupo', jsonb_build_object('nombre', g.nombre, 'personas', npers)
      || case when yo.rol = 'admin' then jsonb_build_object('invitacion', g.invitacion) else '{}'::jsonb end,
    'materia', g.materia,
    'minimo', 5,
    'temas', temas,
    'nuevos', nuevos,
    'por_revisar', nrev,
    'tarjetas', (select jsonb_build_object('total', count(*), 'hoy', count(*) filter (where t.toca <= hoy))
                 from public.c_tarjeta t where t.persona = yo.id),
    'bancos', (select count(*) from public.c_banco b where b.persona = yo.id),
    'juego', jsonb_build_object('hoy', hoy_pts, 'semana', sem_pts, 'racha', racha, 'meta', 50),
    'liga', liga,
    'retos', retos
  );
end $$;

-- Pone de 0 a 4 rivales automáticos en la sala (reemplaza a los que hubiera). Solo quien creó el reto.
-- nivel: 1 tranquilo (acierta 45 %), 2 parejo (65 %), 3 difícil (85 %).
create or replace function public.c_reto_rivales(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; r public.c_reto; rid uuid; cuantos int; niv int;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  rid := public.c_uuid(p->'reto');
  cuantos := public.c_ent(p->'n', 0, 4);
  niv := case when public.c_vacio(p->'nivel') then 2 else public.c_ent(p->'nivel', 1, 3) end;
  select * into r from public.c_reto where id = rid for update;
  if not found or r.grupo <> yo.grupo then
    perform public.c_falla('no_existe');
  end if;
  if r.creador <> yo.id then
    perform public.c_falla('permiso');
  end if;
  if r.fase <> 'sala' or r.creado < clock_timestamp() - interval '15 minutes' then
    perform public.c_falla('no_existe');
  end if;
  update public.c_reto set rivales = coalesce((
    select jsonb_agg(jsonb_build_object('apodo', x.apodo, 'avatar', x.avatar, 'nivel', niv, 'semilla', public.c_codigo(),
      'puntos', 0, 'seguidas', 0, 'mejor', 0) order by x.n)
    from (values (1, 'Chip', 990110), (2, 'Pixel', 990706), (3, 'Turbo', 990308), (4, 'Bit', 990505)) x(n, apodo, avatar)
    where x.n <= cuantos), '[]'::jsonb)
  where id = rid;
  return '{}'::jsonb;
end $$;

create or replace function public.c_entrar(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g public.c_grupo; ap text; av int := 0; k text; n int; entradas int;
begin
  perform public.c_obj(p);
  if p->>'g' is null or p->>'g' !~ '^[0-9a-f]{32}$' then
    perform public.c_falla('invitacion');
  end if;
  -- Bloquea el grupo: serializa los ingresos (apodo único, máximo de personas y entradas del día).
  select * into g from public.c_grupo where invitacion = p->>'g' for update;
  if not found then
    perform public.c_falla('invitacion');
  end if;
  if jsonb_typeof(p->'apodo') is distinct from 'string' then
    perform public.c_falla('apodo');
  end if;
  ap := btrim(p->>'apodo');
  if char_length(ap) not between 2 and 20 then
    perform public.c_falla('apodo');
  end if;
  if not public.c_vacio(p->'avatar') then
    av := public.c_ent(p->'avatar', 0, 999999999);
    if not public.c_avatar_ok(av, 1) then
      perform public.c_falla('datos');
    end if;
  end if;
  if exists (select 1 from public.c_persona where grupo = g.id and lower(apodo) = lower(ap)) then
    perform public.c_falla('apodo');
  end if;
  select count(*) into n from public.c_persona where grupo = g.id;
  if n >= 30 then
    perform public.c_falla('lleno');
  end if;
  -- Máximo 60 entradas por grupo y día (cuenta solo las que entran; un error no suma).
  entradas := case when g.entrar_dia = public.c_hoy() then g.entrar_n else 0 end;
  if entradas >= 60 then
    perform public.c_falla('tope');
  end if;
  k := public.c_codigo();
  insert into public.c_persona (grupo, apodo, codigo_hash, avatar)
  values (g.id, ap, public.c_hash(k), av);
  update public.c_grupo set entrar_dia = public.c_hoy(), entrar_n = entradas + 1 where id = g.id;
  return jsonb_build_object('k', k, 'apodo', ap, 'avatar', av);
end $$;

create or replace function public.c_avatar(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; av int;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  av := public.c_ent(p->'avatar', 0, 999999999);
  if not public.c_avatar_ok(av, public.c_nivel(public.c_xp(yo.id))) then
    perform public.c_falla('datos');
  end if;
  update public.c_persona set avatar = av where id = yo.id;
  return jsonb_build_object('avatar', av);
end $$;

-- Las auxiliares quedan cerradas; la nueva pública, solo para anon.
revoke all on function public.c_xp(uuid), public.c_nivel(int), public.c_avatar_ok(int, int), public.c_rival_juega(jsonb, int, text),
  public.c_rival_hora(timestamptz, int, double precision), public.c_reto_rivales(jsonb) from public, anon, authenticated;
grant execute on function public.c_reto_rivales(jsonb) to anon;
