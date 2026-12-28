-- ===================== Funciones públicas (contrato) =====================

-- Crea grupo y su admin. Solo desde el editor de SQL (no tiene permiso para anon).
create or replace function public.c_crear_grupo(p_nombre text, p_materia text, p_apodo text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare gid uuid; inv text; k text; ap text;
begin
  if p_nombre is null or char_length(btrim(p_nombre)) not between 1 and 80 then
    perform public.c_falla('datos');
  end if;
  if not exists (select 1 from public.c_tema where materia = p_materia) then
    perform public.c_falla('datos');
  end if;
  ap := btrim(coalesce(p_apodo, ''));
  if char_length(ap) not between 2 and 20 then
    perform public.c_falla('datos');
  end if;
  inv := public.c_codigo();
  k := public.c_codigo();
  insert into public.c_grupo (nombre, materia, invitacion)
  values (btrim(p_nombre), p_materia, inv) returning id into gid;
  insert into public.c_persona (grupo, apodo, codigo_hash, rol)
  values (gid, ap, public.c_hash(k), 'admin');
  return jsonb_build_object('invitacion', inv, 'k', k);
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
    av := public.c_ent(p->'avatar', 0, 11);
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
      'puntos', sum(c.puntos), 'yo', q.id = yo.id) obj
    from public.c_persona q join public.c_puntos c on c.persona = q.id and c.dia >= lun
    where q.grupo = yo.grupo and q.liga
    group by q.id, q.apodo, q.avatar
    having sum(c.puntos) > 0
  ) s;

  select coalesce(jsonb_agg(s.obj order by s.creado desc), '[]'::jsonb) into retos
  from (
    select r.creado, jsonb_build_object(
      'id', r.id, 'tema', r.tema, 'apodo', q.apodo, 'avatar', q.avatar, 'fase', r.fase,
      'jugadores', (select count(*) from public.c_reto_jugador j where j.reto = r.id)) obj
    from public.c_reto r join public.c_persona q on q.id = r.creador
    where r.grupo = yo.grupo and r.fase = 'sala'
      and r.creado > clock_timestamp() - interval '15 minutes'
  ) s;

  return jsonb_build_object(
    'yo', jsonb_build_object('id', yo.id, 'apodo', yo.apodo, 'rol', yo.rol, 'avatar', yo.avatar, 'en_liga', yo.liga),
    'grupo', jsonb_build_object('nombre', g.nombre, 'personas', npers)
      || case when yo.rol = 'admin' then jsonb_build_object('invitacion', g.invitacion) else '{}'::jsonb end,
    'materia', g.materia,
    'minimo', 5,
    'temas', temas,
    'nuevos', nuevos,
    'por_revisar', nrev,
    'tarjetas', (select jsonb_build_object('total', count(*), 'hoy', count(*) filter (where t.toca <= hoy))
                 from public.c_tarjeta t where t.persona = yo.id),
    'juego', jsonb_build_object('hoy', hoy_pts, 'semana', sem_pts, 'racha', racha, 'meta', 50),
    'liga', liga,
    'retos', retos
  );
end $$;

create or replace function public.c_practica(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; tem int; n int; res jsonb;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  tem := public.c_tema_de(p->'tema', yo.grupo);
  n := case when public.c_vacio(p->'n') then 10 else public.c_ent(p->'n', 1, 30) end;
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', x.id, 'tema', x.tema, 'texto', x.texto, 'opciones', x.opciones, 'pista', public.c_pista(x.texto, x.tema))
    order by x.grp, x.azar), '[]'::jsonb) into res
  from (
    select pr.id, pr.tema, pr.texto, pr.opciones,
      case when r.pregunta is null then 0 when not r.ultima then 1 else 2 end grp,
      random() azar
    from public.c_pregunta pr
    left join public.c_respuesta r on r.pregunta = pr.id and r.persona = yo.id
    where (pr.grupo is null or pr.grupo = yo.grupo)
      and (tem is null or pr.tema = tem)
    order by grp, azar
    limit n
  ) x;
  return jsonb_build_object('preguntas', res);
end $$;

create or replace function public.c_responder(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; q public.c_pregunta; pid text; op int; ok boolean; pts int;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  pid := public.c_txt(p->'pregunta', 1, 64);
  op := public.c_ent(p->'opcion', 0, 9);
  select * into q from public.c_pregunta where id = pid and (grupo is null or grupo = yo.grupo);
  if not found then
    perform public.c_falla('no_existe');
  end if;
  -- Una pregunta de un reto que no ha terminado no se contesta aquí: revelaría la correcta antes de tiempo.
  if exists (select 1 from public.c_reto r where r.grupo = yo.grupo and r.fase <> 'fin'
             and r.creado > clock_timestamp() - interval '24 hours' and pid = any(r.preguntas)) then
    perform public.c_falla('datos');
  end if;
  if op >= jsonb_array_length(q.opciones) then
    perform public.c_falla('datos');
  end if;
  ok := op = q.correcta;
  pts := public.c_anota(yo.id, q.id, ok, true);
  return jsonb_build_object('ok', ok, 'correcta', q.correcta, 'porque', q.porque,
                            'puntos', pts, 'racha', public.c_racha(yo.id));
end $$;

create or replace function public.c_subir(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  yo public.c_persona;
  tip text;
  tem int;
  tit text;
  fue text;
  cl boolean := false;
  cu jsonb;
  cuerpo jsonb;
  texto text;
  ops jsonb;
  opsn jsonb := '[]'::jsonb;
  el jsonb;
  corr int;
  porque text;
  f text;
  rr text;
  nid uuid;
  n int;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  tip := p->>'tipo';
  if tip is null or tip not in ('apunte', 'pregunta', 'tarjeta') then
    perform public.c_falla('datos');
  end if;
  tem := public.c_tema_de(p->'tema', yo.grupo);
  if tem is null then
    perform public.c_falla('datos');
  end if;
  tit := public.c_txt(p->'titulo', 1, 120);
  fue := public.c_txt(p->'fuente', 1, 300);
  if not public.c_vacio(p->'clinico') then
    cl := public.c_bool(p->'clinico');
  end if;
  cu := p->'cuerpo';
  if cu is null or jsonb_typeof(cu) <> 'object' then
    perform public.c_falla('datos');
  end if;
  if tip = 'apunte' then
    cuerpo := jsonb_build_object('texto', public.c_txt(cu->'texto', 1, 8000));
  elsif tip = 'pregunta' then
    texto := public.c_txt(cu->'texto', 1, 8000);
    ops := cu->'opciones';
    if ops is null or jsonb_typeof(ops) <> 'array' then
      perform public.c_falla('datos');
    end if;
    if jsonb_array_length(ops) not between 2 and 5 then
      perform public.c_falla('datos');
    end if;
    for el in select e.value from jsonb_array_elements(ops) as e(value) loop
      opsn := opsn || jsonb_build_array(public.c_txt(el, 1, 400));
    end loop;
    corr := public.c_ent(cu->'correcta', 0, 4);
    if corr >= jsonb_array_length(opsn) then
      perform public.c_falla('datos');
    end if;
    porque := public.c_txt(cu->'porque', 1, 8000);
    cuerpo := jsonb_build_object('texto', texto, 'opciones', opsn, 'correcta', corr, 'porque', porque);
  else
    f := public.c_txt(cu->'f', 1, 1000);
    rr := public.c_txt(cu->'r', 1, 4000);
    cuerpo := jsonb_build_object('f', f, 'r', rr);
  end if;
  -- Bloquea a la persona para que dos envíos a la vez no rebasen el tope.
  perform 1 from public.c_persona where id = yo.id for update;
  select count(*) into n from public.c_aporte where persona = yo.id and estado = 'revisar';
  if n >= 100 then
    perform public.c_falla('tope');
  end if;
  insert into public.c_aporte (grupo, persona, tipo, tema, titulo, cuerpo, fuente, clinico, estado)
  values (yo.grupo, yo.id, tip, tem, tit, cuerpo, fue, cl, 'revisar')
  returning id into nid;
  return jsonb_build_object('id', nid, 'estado', 'revisar');
end $$;

create or replace function public.c_aporte(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; a public.c_aporte; aid uuid; ver boolean;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  aid := public.c_uuid(p->'id');
  select * into a from public.c_aporte where id = aid and grupo = yo.grupo;
  if not found then
    perform public.c_falla('no_existe');
  end if;
  ver := a.persona = yo.id or public.c_puede(yo, a);
  if not ver and a.estado <> 'aprobado' then
    perform public.c_falla('no_existe');
  end if;
  return public.c_aporte_js(a, yo.id, ver);
end $$;

create or replace function public.c_pendientes(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; res jsonb;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  select coalesce(jsonb_agg(public.c_aporte_js(s.a, yo.id, true) order by s.creado), '[]'::jsonb) into res
  from (
    select a, a.creado from public.c_aporte a
    where a.grupo = yo.grupo and public.c_puede(yo, a)
    order by a.creado limit 100
  ) s;
  return jsonb_build_object('aportes', res);
end $$;

create or replace function public.c_revisar(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; a public.c_aporte; aid uuid; si boolean; nt text; nuevo text;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  aid := public.c_uuid(p->'id');
  si := public.c_bool(p->'si');
  if not public.c_vacio(p->'nota') then
    nt := public.c_txt(p->'nota', 1, 500);
  end if;
  select * into a from public.c_aporte where id = aid and grupo = yo.grupo for update;
  if not found then
    perform public.c_falla('no_existe');
  end if;
  if not public.c_puede(yo, a) then
    perform public.c_falla('permiso');
  end if;
  nuevo := case when si then 'aprobado' else 'rechazado' end;
  update public.c_aporte set estado = nuevo, nota = nt, revisor = yo.id where id = aid;
  if si and a.tipo = 'pregunta' then
    insert into public.c_pregunta (id, tema, grupo, aporte, texto, opciones, correcta, porque)
    values ('ap' || replace(a.id::text, '-', ''), a.tema, a.grupo, a.id,
            a.cuerpo->>'texto', a.cuerpo->'opciones', (a.cuerpo->>'correcta')::int, a.cuerpo->>'porque')
    on conflict (id) do nothing;
  end if;
  if si and not a.premiado then
    perform public.c_suma(a.persona, 25);
    update public.c_aporte set premiado = true where id = aid;
  end if;
  return jsonb_build_object('estado', nuevo);
end $$;

create or replace function public.c_borrar_aporte(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; a public.c_aporte; aid uuid;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  aid := public.c_uuid(p->'id');
  select * into a from public.c_aporte where id = aid and grupo = yo.grupo;
  if not found then
    perform public.c_falla('no_existe');
  end if;
  if a.persona <> yo.id and yo.rol <> 'admin' then
    perform public.c_falla('permiso');
  end if;
  delete from public.c_aporte where id = aid;
  return '{}'::jsonb;
end $$;

create or replace function public.c_personas(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; res jsonb;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  if yo.rol <> 'admin' then
    perform public.c_falla('permiso');
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'apodo', q.apodo, 'rol', q.rol, 'avatar', q.avatar)
                  order by q.creado), '[]'::jsonb) into res
  from public.c_persona q where q.grupo = yo.grupo;
  return jsonb_build_object('personas', res);
end $$;

create or replace function public.c_rol(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; t public.c_persona; pid uuid; rl text;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  if yo.rol <> 'admin' then
    perform public.c_falla('permiso');
  end if;
  pid := public.c_uuid(p->'persona');
  rl := p->>'rol';
  if rl is null or rl not in ('alumno', 'medico') then
    perform public.c_falla('datos');
  end if;
  select * into t from public.c_persona where id = pid and grupo = yo.grupo;
  if not found then
    perform public.c_falla('no_existe');
  end if;
  if t.rol = 'admin' then
    perform public.c_falla('permiso');
  end if;
  update public.c_persona set rol = rl where id = pid;
  return '{}'::jsonb;
end $$;

create or replace function public.c_tarjetas_guardar(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  yo public.c_persona;
  tem int;
  arr jsonb;
  el jsonb;
  f text;
  rr text;
  hu text;
  fila int;
  n int;
  guardadas int := 0;
  repetidas int := 0;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  tem := public.c_tema_de(p->'tema', yo.grupo);
  arr := p->'tarjetas';
  if arr is null or jsonb_typeof(arr) <> 'array' then
    perform public.c_falla('datos');
  end if;
  if jsonb_array_length(arr) = 0 then
    perform public.c_falla('datos');
  end if;
  if jsonb_array_length(arr) > 500 then
    perform public.c_falla('tope');
  end if;
  -- Bloquea a la persona para que dos llamadas a la vez no rebasen 5 000.
  perform 1 from public.c_persona where id = yo.id for update;
  select count(*) into n from public.c_tarjeta where persona = yo.id;
  for el in select e.value from jsonb_array_elements(arr) as e(value) loop
    if jsonb_typeof(el) <> 'object' then
      perform public.c_falla('datos');
    end if;
    f := public.c_txt(el->'f', 1, 1000);
    rr := public.c_txt(el->'r', 1, 4000);
    hu := encode(sha256(convert_to(char_length(f)::text || ':' || f || rr, 'UTF8')), 'hex');
    insert into public.c_tarjeta (persona, tema, f, r, huella, caja, toca)
    values (yo.id, tem, f, rr, hu, 0, public.c_hoy())
    on conflict (persona, huella) do nothing;
    get diagnostics fila = row_count;
    if fila = 0 then
      repetidas := repetidas + 1;
    else
      guardadas := guardadas + 1;
      if n + guardadas > 5000 then
        perform public.c_falla('tope');
      end if;
    end if;
  end loop;
  return jsonb_build_object('guardadas', guardadas, 'repetidas', repetidas);
end $$;

create or replace function public.c_tarjetas(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; solo_hoy boolean := false; desde_n int := 0; total int; res jsonb;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  if not public.c_vacio(p->'hoy') then
    solo_hoy := public.c_bool(p->'hoy');
  end if;
  -- desde: desplazamiento para paginar (0 si falta). Sin hoy: 200 por página; con hoy: 50.
  if not public.c_vacio(p->'desde') then
    desde_n := public.c_ent(p->'desde', 0, 999999999);
  end if;
  select count(*) into total from public.c_tarjeta t where t.persona = yo.id;
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'tema', s.tema, 'f', s.f, 'r', s.r, 'caja', s.caja)
                  order by s.toca, s.ts, s.id), '[]'::jsonb) into res
  from (
    select t.* from public.c_tarjeta t
    where t.persona = yo.id and (not solo_hoy or t.toca <= public.c_hoy())
    order by t.toca, t.ts, t.id
    limit (case when solo_hoy then 50 else 200 end) offset desde_n
  ) s;
  return jsonb_build_object('tarjetas', res, 'total', total);
end $$;

create or replace function public.c_tarjeta_repaso(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; t public.c_tarjeta; tid uuid; bien boolean; nc int; nt date; pts int := 0; hoy date := public.c_hoy();
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  tid := public.c_uuid(p->'id');
  bien := public.c_bool(p->'bien');
  select * into t from public.c_tarjeta where id = tid and persona = yo.id for update;
  if not found then
    perform public.c_falla('no_existe');
  end if;
  -- 2 puntos solo en el primer repaso del día de cada tarjeta.
  if t.repaso_dia is distinct from hoy then
    pts := 2;
  end if;
  if not bien then
    nc := 0;
    nt := hoy;
  elsif t.bien_dia = hoy then
    -- Ya se repasó bien hoy: no vuelve a subir de caja.
    nc := t.caja;
    nt := t.toca;
  else
    nc := least(t.caja + 1, 6);
    nt := hoy + (array[1, 3, 7, 16, 35, 90])[nc];
  end if;
  update public.c_tarjeta
  set caja = nc, toca = nt, repaso_dia = hoy,
      bien_dia = case when bien then hoy else t.bien_dia end
  where id = tid;
  perform public.c_suma(yo.id, pts);
  return jsonb_build_object('caja', nc, 'toca', nt, 'puntos', pts, 'racha', public.c_racha(yo.id));
end $$;

create or replace function public.c_tarjeta_borrar(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; tid uuid;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  tid := public.c_uuid(p->'id');
  delete from public.c_tarjeta where id = tid and persona = yo.id;
  if not found then
    perform public.c_falla('no_existe');
  end if;
  return '{}'::jsonb;
end $$;

create or replace function public.c_salir(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  perform 1 from public.c_grupo where id = yo.grupo for update;
  if yo.rol = 'admin' and (select count(*) from public.c_persona where grupo = yo.grupo and rol = 'admin') = 1 then
    perform public.c_falla('permiso');
  end if;
  -- Borrado en cascada: respuestas, tarjetas, puntos, aportes propios y retos creados.
  delete from public.c_persona where id = yo.id;
  return '{}'::jsonb;
end $$;

create or replace function public.c_avatar(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; av int;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  av := public.c_ent(p->'avatar', 0, 11);
  update public.c_persona set avatar = av where id = yo.id;
  return jsonb_build_object('avatar', av);
end $$;

create or replace function public.c_liga(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; si boolean;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  si := public.c_bool(p->'si');
  update public.c_persona set liga = si where id = yo.id;
  return '{}'::jsonb;
end $$;
