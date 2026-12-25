-- ----- Reto en vivo -----

create or replace function public.c_reto_crear(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; tem int; n int; arr text[]; rid uuid;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  tem := public.c_tema_de(p->'tema', yo.grupo);
  n := case when public.c_vacio(p->'n') then 8 else public.c_ent(p->'n', 5, 12) end;
  if n not in (5, 8, 12) then
    perform public.c_falla('datos');
  end if;
  delete from public.c_reto where creado < clock_timestamp() - interval '24 hours';
  select array_agg(s.id) into arr from (
    select pr.id from public.c_pregunta pr
    where (pr.grupo is null or pr.grupo = yo.grupo) and (tem is null or pr.tema = tem)
    order by random() limit n
  ) s;
  if arr is null then
    perform public.c_falla('datos');
  end if;
  insert into public.c_reto (grupo, creador, tema, preguntas, fase, desde)
  values (yo.grupo, yo.id, tem, arr, 'sala', clock_timestamp())
  returning id into rid;
  insert into public.c_reto_jugador (reto, persona) values (rid, yo.id);
  return jsonb_build_object('reto', rid);
end $$;

create or replace function public.c_reto_unir(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; r public.c_reto; rid uuid; n int;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  rid := public.c_uuid(p->'reto');
  select * into r from public.c_reto where id = rid for update;
  if not found or r.grupo <> yo.grupo then
    perform public.c_falla('no_existe');
  end if;
  if r.fase <> 'sala' or r.creado < clock_timestamp() - interval '15 minutes' then
    perform public.c_falla('no_existe');
  end if;
  if exists (select 1 from public.c_reto_jugador where reto = rid and persona = yo.id) then
    return '{}'::jsonb;
  end if;
  select count(*) into n from public.c_reto_jugador where reto = rid;
  if n >= 30 then
    perform public.c_falla('lleno');
  end if;
  insert into public.c_reto_jugador (reto, persona) values (rid, yo.id);
  return '{}'::jsonb;
end $$;

create or replace function public.c_reto_empezar(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; r public.c_reto; rid uuid;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  rid := public.c_uuid(p->'reto');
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
  update public.c_reto set fase = 'cuenta', desde = clock_timestamp(), i = 0 where id = rid;
  return '{}'::jsonb;
end $$;

create or replace function public.c_reto(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; r public.c_reto; rid uuid; est jsonb;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  rid := public.c_uuid(p->'reto');
  select * into r from public.c_reto where id = rid for update;
  if not found or r.grupo <> yo.grupo then
    perform public.c_falla('no_existe');
  end if;
  if not exists (select 1 from public.c_reto_jugador where reto = rid and persona = yo.id) then
    perform public.c_falla('no_existe');
  end if;
  -- Llamar a c_reto cuenta como "sigo aquí" (sin esto no se espera a quien no llama en 10 s).
  update public.c_reto_jugador set visto = clock_timestamp() where reto = rid and persona = yo.id;
  perform public.c_avanza(rid);
  est := public.c_reto_estado(rid, yo.id);
  -- Si el aparato ya tiene esta pregunta no se le vuelve a mandar.
  if jsonb_typeof(p->'tengo') = 'number' and est->'i' = p->'tengo' then
    est := est - 'pregunta';
  end if;
  return est;
end $$;

-- Reacción que ven los demás de la sala (0 a 5). Una cada 700 ms; las de más se ignoran.
create or replace function public.c_reto_reaccion(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; rid uuid; n int;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  rid := public.c_uuid(p->'reto');
  n := public.c_ent(p->'n', 0, 5);
  if not exists (select 1 from public.c_reto_jugador j join public.c_reto r on r.id = j.reto
      where j.reto = rid and j.persona = yo.id and r.grupo = yo.grupo) then
    perform public.c_falla('no_existe');
  end if;
  update public.c_reto_jugador set reac = n, reac_ts = clock_timestamp()
  where reto = rid and persona = yo.id and activo and (reac_ts is null or reac_ts < clock_timestamp() - interval '700 milliseconds');
  return '{}'::jsonb;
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
  end if;
  insert into public.c_reto_resp (reto, i, persona, opcion, ok, puntos, ts)
  values (rid, ii, yo.id, op, ok, pts, clock_timestamp());
  update public.c_reto_jugador
  set puntos = puntos + pts, seguidas = case when ok then seguidas + 1 else 0 end,
      mejor = greatest(mejor, case when ok then seguidas + 1 else 0 end)
  where reto = rid and persona = yo.id;
  -- Cuenta para las fallas del grupo (primer intento), sin puntos de práctica.
  perform public.c_anota(yo.id, qq.id, ok, false);
  return '{}'::jsonb;
end $$;

create or replace function public.c_reto_salir(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; r public.c_reto; rid uuid;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  rid := public.c_uuid(p->'reto');
  select * into r from public.c_reto where id = rid for update;
  if not found or r.grupo <> yo.grupo then
    perform public.c_falla('no_existe');
  end if;
  if not exists (select 1 from public.c_reto_jugador where reto = rid and persona = yo.id) then
    perform public.c_falla('no_existe');
  end if;
  if r.fase = 'sala' then
    -- En sala: el creador borra el reto; quien no lo creó sale de la lista.
    if r.creador = yo.id then
      delete from public.c_reto where id = rid;
    else
      delete from public.c_reto_jugador where reto = rid and persona = yo.id;
    end if;
  else
    -- Ya empezó: queda como jugador inactivo (conserva puntos y lugar; no se le espera).
    update public.c_reto_jugador set activo = false where reto = rid and persona = yo.id;
  end if;
  return '{}'::jsonb;
end $$;

-- ===================== Administración del grupo (solo admin) =====================

-- Cambia la invitación: el link anterior deja de servir.
create or replace function public.c_nueva_invitacion(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; inv text;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  if yo.rol <> 'admin' then
    perform public.c_falla('permiso');
  end if;
  perform 1 from public.c_grupo where id = yo.grupo for update;
  inv := public.c_codigo();
  update public.c_grupo set invitacion = inv where id = yo.grupo;
  return jsonb_build_object('invitacion', inv);
end $$;

-- Quita a una persona del grupo (igual que c_salir). A un admin no (tampoco a sí mismo: para eso, c_salir).
create or replace function public.c_quitar_persona(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo public.c_persona; t public.c_persona; pid uuid;
begin
  perform public.c_obj(p);
  yo := public.c_k(p);
  if yo.rol <> 'admin' then
    perform public.c_falla('permiso');
  end if;
  pid := public.c_uuid(p->'persona');
  perform 1 from public.c_grupo where id = yo.grupo for update;
  select * into t from public.c_persona where id = pid and grupo = yo.grupo;
  if not found then
    perform public.c_falla('no_existe');
  end if;
  if t.rol = 'admin' then
    perform public.c_falla('permiso');
  end if;
  delete from public.c_persona where id = t.id;
  return '{}'::jsonb;
end $$;

-- ===================== Permisos =====================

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
    'c_nueva_invitacion', 'c_quitar_persona'];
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
      execute format('revoke all on public.c_grupo, public.c_persona, public.c_tema, public.c_aporte, public.c_pregunta, public.c_respuesta, public.c_tarjeta, public.c_puntos, public.c_reto, public.c_reto_jugador, public.c_reto_resp from %I', rol);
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
