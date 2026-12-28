-- ===================== Carga única de las preguntas =====================

-- Recibe los 28 temas y las 690 preguntas de site/estudio-banco.json (carga.mjs) y luego se borra sola.
-- Pide un código de un solo uso; aquí solo está su huella. No toca nada que no sean temas y preguntas.
create or replace function public.carga_unica(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare nt int; np int;
begin
  if encode(sha256(convert_to(coalesce(p->>'codigo', ''), 'UTF8')), 'hex') <> 'b4e871ca79842d1b69db37b59921db7bf84b7aca8185bcbd629a0d693cae0854' then
    raise exception using errcode = 'P0001', message = 'codigo';
  end if;
  insert into public.c_tema (materia, nombre, orden)
  select 'gastro', t.v, t.n from jsonb_array_elements_text(p->'temas') with ordinality as t(v, n)
  on conflict (materia, nombre) do nothing;
  insert into public.c_pregunta (id, tema, texto, opciones, correcta, porque)
  select q->>0, t.id, q->>2, q->3, (q->>4)::int, q->>5
  from jsonb_array_elements(p->'preguntas') q
  join public.c_tema t on t.materia = 'gastro' and t.nombre = q->>1
  on conflict (id) do nothing;
  select count(*) into nt from public.c_tema;
  select count(*) into np from public.c_pregunta;
  if nt <> 28 or np <> 690 then
    raise exception using errcode = 'P0001', message = format('esperaba 28 y 690, hay %s y %s', nt, np);
  end if;
  drop function public.carga_unica(jsonb);
  return jsonb_build_object('temas', nt, 'preguntas', np);
end $$;
revoke all on function public.carga_unica(jsonb) from public, authenticated;
grant execute on function public.carga_unica(jsonb) to anon;
