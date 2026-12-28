-- ===================== Auxiliares =====================

create or replace function public.c_falla(c text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  raise exception using errcode = 'P0001', message = c;
end $$;

create or replace function public.c_vacio(v jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select v is null or jsonb_typeof(v) = 'null'
$$;

create or replace function public.c_obj(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p is null or jsonb_typeof(p) <> 'object' then
    perform public.c_falla('datos');
  end if;
end $$;

create or replace function public.c_codigo() returns text
language sql security definer set search_path = '' as $$
  select substr(encode(sha256(convert_to(gen_random_uuid()::text || gen_random_uuid()::text, 'UTF8')), 'hex'), 1, 32)
$$;

create or replace function public.c_hash(k text) returns text
language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(k, 'UTF8')), 'hex')
$$;

create or replace function public.c_hoy() returns date
language sql stable set search_path = '' as $$
  select (clock_timestamp() at time zone 'America/Mexico_City')::date
$$;

create or replace function public.c_lunes() returns date
language sql stable set search_path = '' as $$
  select date_trunc('week', clock_timestamp() at time zone 'America/Mexico_City')::date
$$;

create or replace function public.c_txt(v jsonb, mn int, mx int) returns text
language plpgsql security definer set search_path = '' as $$
declare t text;
begin
  if v is null or jsonb_typeof(v) <> 'string' then
    perform public.c_falla('datos');
  end if;
  t := btrim(v #>> '{}');
  if char_length(t) < mn or char_length(t) > mx then
    perform public.c_falla('datos');
  end if;
  return t;
end $$;

create or replace function public.c_ent(v jsonb, lo int, hi int) returns int
language plpgsql security definer set search_path = '' as $$
declare t text;
begin
  if v is null or jsonb_typeof(v) <> 'number' then
    perform public.c_falla('datos');
  end if;
  t := v #>> '{}';
  if t !~ '^-?[0-9]{1,9}$' then
    perform public.c_falla('datos');
  end if;
  if t::int < lo or t::int > hi then
    perform public.c_falla('datos');
  end if;
  return t::int;
end $$;

create or replace function public.c_bool(v jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if v is null or jsonb_typeof(v) <> 'boolean' then
    perform public.c_falla('datos');
  end if;
  return v::boolean;
end $$;

create or replace function public.c_uuid(v jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare t text;
begin
  if v is null or jsonb_typeof(v) <> 'string' then
    perform public.c_falla('datos');
  end if;
  t := v #>> '{}';
  if t !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    perform public.c_falla('datos');
  end if;
  return t::uuid;
end $$;

-- Tema opcional: null si falta; si viene, debe ser de la materia del grupo.
create or replace function public.c_tema_de(v jsonb, grupo_id uuid) returns int
language plpgsql security definer set search_path = '' as $$
declare t int;
begin
  if public.c_vacio(v) then
    return null;
  end if;
  t := public.c_ent(v, 1, 999999999);
  if not exists (
    select 1 from public.c_tema x join public.c_grupo g on g.materia = x.materia
    where x.id = t and g.id = grupo_id
  ) then
    perform public.c_falla('datos');
  end if;
  return t;
end $$;

-- Identifica a la persona por su código personal (k). Solo se guarda su hash.
create or replace function public.c_k(p jsonb) returns public.c_persona
language plpgsql security definer set search_path = '' as $$
declare kk text; r public.c_persona;
begin
  kk := p->>'k';
  if kk is null or kk !~ '^[0-9a-f]{32}$' then
    perform public.c_falla('codigo');
  end if;
  select * into r from public.c_persona where codigo_hash = public.c_hash(kk);
  if not found then
    perform public.c_falla('codigo');
  end if;
  return r;
end $$;

-- ¿Puede esta persona revisar este aporte? Clínico: solo otro médico. No clínico: admin (también lo suyo).
create or replace function public.c_puede(p public.c_persona, a public.c_aporte) returns boolean
language sql stable set search_path = '' as $$
  select a.grupo = p.grupo and a.estado = 'revisar' and (
    (a.clinico and p.rol = 'medico' and a.persona <> p.id)
    or (not a.clinico and p.rol = 'admin')
  )
$$;

create or replace function public.c_aporte_js(a public.c_aporte, yo_id uuid, ver boolean) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', a.id, 'tipo', a.tipo, 'tema', a.tema, 'titulo', a.titulo,
    'cuerpo', case when a.tipo = 'pregunta' and not ver then a.cuerpo - 'correcta' - 'porque' else a.cuerpo end,
    'fuente', a.fuente, 'clinico', a.clinico, 'estado', a.estado, 'nota', a.nota,
    'apodo', q.apodo, 'avatar', q.avatar, 'mio', a.persona = yo_id)
  from public.c_persona q where q.id = a.persona
$$;

-- Suma puntos de hoy (America/Mexico_City). Solo si n > 0.
create or replace function public.c_suma(pers uuid, n int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if n > 0 then
    insert into public.c_puntos (persona, dia, puntos) values (pers, public.c_hoy(), n)
    on conflict (persona, dia) do update set puntos = c_puntos.puntos + excluded.puntos;
  end if;
end $$;

create or replace function public.c_racha(pers uuid) returns int
language plpgsql security definer set search_path = '' as $$
declare d date := public.c_hoy(); n int := 0;
begin
  if not exists (select 1 from public.c_puntos where persona = pers and dia = d and puntos > 0) then
    d := d - 1;
  end if;
  while exists (select 1 from public.c_puntos where persona = pers and dia = d and puntos > 0) loop
    n := n + 1;
    d := d - 1;
  end loop;
  return n;
end $$;

-- Registra una respuesta (primer intento cuenta) y, si dar, calcula los puntos de práctica.
-- Puntos: 10 acierto la primera vez que se contesta; 4 acierto en otro caso si no hubo ya un acierto hoy;
-- 1 falla solo la primera vez que se contesta ese día; cualquier otra respuesta del día da 0.
create or replace function public.c_anota(pers uuid, preg text, ok boolean, dar boolean) returns int
language plpgsql security definer set search_path = '' as $$
declare fila public.c_respuesta; pts int := 0; hoy date := public.c_hoy();
begin
  -- Serializa las respuestas de una persona (evita carreras en puntos y primer intento).
  perform 1 from public.c_persona where id = pers for update;
  select * into fila from public.c_respuesta where persona = pers and pregunta = preg;
  if not found then
    pts := case when ok then 10 else 1 end;
    insert into public.c_respuesta (persona, pregunta, primera, ultima, veces, ts, acierto_dia)
    values (pers, preg, ok, ok, 1, clock_timestamp(), case when ok then hoy end);
  else
    if ok then
      if fila.acierto_dia is distinct from hoy then
        pts := 4;
      end if;
    elsif (fila.ts at time zone 'America/Mexico_City')::date < hoy then
      pts := 1;
    end if;
    update public.c_respuesta
    set ultima = ok, veces = veces + 1, ts = clock_timestamp(),
        acierto_dia = case when ok then hoy else acierto_dia end
    where persona = pers and pregunta = preg;
  end if;
  if not dar then
    pts := 0;
  end if;
  perform public.c_suma(pers, pts);
  return pts;
end $$;

-- Cierra una pregunta del reto: quien no contestó pierde la racha de aciertos seguidos.
create or replace function public.c_cierra(rid uuid, q_i int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.c_reto_jugador j set seguidas = 0
  where j.reto = rid and not exists (
    select 1 from public.c_reto_resp x where x.reto = rid and x.i = q_i and x.persona = j.persona
  );
end $$;

-- Al llegar a fin: 5 por jugar a todos; 20, 12 y 6 a los tres primeros (solo con 2 o más). Una sola vez.
create or replace function public.c_premia(rid uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  update public.c_reto set cerrado = true where id = rid and not cerrado;
  if not found then
    return;
  end if;
  select count(*) into n from public.c_reto_jugador where reto = rid;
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
    from top t where t.rn <= 3
    on conflict (persona, dia) do update set puntos = c_puntos.puntos + excluded.puntos;
  end if;
end $$;

-- Avanza la máquina de fases del reto según el reloj de la base. Debe llamarse con la fila bloqueada.
-- Tiempos fijos del reto, en ms. Todos los aparatos los usan con la hora del servidor:
--   abre    la pregunta se lee antes de que aparezcan las opciones, y da margen a que llegue a todos
--   gracia  espera después del cierre a respuestas que venían en camino
--   revela  suspenso antes de mostrar la correcta
create or replace function public.c_reto_ms(que text) returns int
language sql immutable set search_path = '' as $$
  select case que when 'abre' then 2400 when 'gracia' then 700 when 'revela' then 1400 end
$$;

create or replace function public.c_reto_dura(fase text, preguntas text[], i int) returns int
language plpgsql security definer set search_path = '' stable as $$
declare q public.c_pregunta;
begin
  if fase = 'cuenta' then return 4000; end if;
  if fase not in ('pregunta', 'resultado') then return null; end if;
  select * into q from public.c_pregunta where id = preguntas[i + 1];
  if fase = 'pregunta' then
    -- Un caso largo necesita más tiempo de lectura: de 20 a 60 s.
    return public.c_reto_ms('abre') + public.c_reto_ms('gracia') + 1000 * least(60, greatest(20, 12 + ceil((char_length(q.texto) + char_length(q.opciones::text)) / 14.0)::int));
  end if;
  return 1000 * least(16, greatest(9, 7 + ceil(char_length(coalesce(q.porque, '')) / 25.0)::int));
end $$;

-- Un caso clínico no dice su tema (sería dar la respuesta); una pregunta suelta sí, porque sin él no se entiende.
create or replace function public.c_pista(texto text, tema_id int) returns text
language sql security definer set search_path = '' stable as $$
  select case when texto ~* '(^caso|años|meses de edad|paciente|^(mujer|hombre|niñ[oa]|adolescente|lactante|joven|var[oó]n)\M)' then null
    else (select t.nombre from public.c_tema t where t.id = tema_id) end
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
begin
  select * into r from public.c_reto where id = rid;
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
    -- El reparto revela qué eligió cada quien: solo con 5 o más respuestas.
    if (select count(*) from public.c_reto_resp x where x.reto = rid and x.i = r.i) >= 5 then
      select coalesce(jsonb_agg(coalesce(c.n, 0) order by g.idx), '[]'::jsonb) into reparto
      from generate_series(0, coalesce(jsonb_array_length(qq.opciones), 0) - 1) g(idx)
      left join (
        select x.opcion, count(*) n from public.c_reto_resp x where x.reto = rid and x.i = r.i group by x.opcion
      ) c on c.opcion = g.idx;
    end if;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', s.id, 'apodo', s.apodo, 'avatar', s.avatar, 'puntos', s.shown,
      'lugar', s.lugar, 'yo', s.id = yo_id, 'contesto', s.contesto, 'activo', s.activo, 'enlinea', s.enlinea, 'reac', s.reac)
    order by s.lugar, s.apodo), '[]'::jsonb) into jugs
  from (
    select q.id, q.apodo, q.avatar, b.shown, b.contesto, b.activo, b.enlinea, b.reac,
      rank() over (order by b.shown desc) lugar
    from (
      select j.persona,
        j.puntos - (case when r.fase = 'pregunta' then coalesce(x.puntos, 0) else 0 end) shown,
        x.persona is not null contesto,
        j.activo,
        j.visto > ahora - interval '10 seconds' enlinea,
        case when j.reac_ts > ahora - interval '5 seconds'
          then jsonb_build_array(j.reac, floor(extract(epoch from j.reac_ts) * 1000)::bigint) end reac
      from public.c_reto_jugador j
      left join public.c_reto_resp x on x.reto = j.reto and x.persona = j.persona and x.i = r.i
      where j.reto = rid
    ) b join public.c_persona q on q.id = b.persona
  ) s;
  return jsonb_build_object(
    'fase', r.fase,
    'i', r.i,
    'total', cardinality(r.preguntas),
    'tema', r.tema,
    'tema_nombre', (select t.nombre from public.c_tema t where t.id = r.tema),
    'creador', r.creador = yo_id,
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
      'racha', yoj.seguidas, 'mejor', yoj.mejor) end,
    'jugadores', jugs,
    'pregunta', case when qq.id is not null then jsonb_build_object('texto', qq.texto, 'opciones', qq.opciones, 'pista', public.c_pista(qq.texto, qq.tema)) end,
    'mia', mia,
    'correcta', case when r.fase = 'resultado' then qq.correcta end,
    'porque', case when r.fase = 'resultado' then qq.porque end,
    'reparto', case when r.fase = 'resultado' then reparto end,
    'gane', case when r.fase = 'resultado' then gane end
  );
end $$;
