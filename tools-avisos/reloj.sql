-- Reloj de los avisos de Carrera de Medicina (Supabase Cron). Va DESPUÉS de avisos.sql y se puede correr otra vez.
--
-- Para qué sirve:
--   1) "med-avisos" (cada minuto): SOLO si hay algún aviso que toca en los próximos 5 segundos, llama a la función
--      "med-avisos" con la contraseña del reloj (guardada en Vault por avisos.sql). La función saca esos avisos y los manda.
--      Si no toca nada, no llama a la función: así se gastan pocas llamadas del plan gratis.
--   2) "med-avisos-limpieza" (una vez al día, 4:17 a. m. en México): borra suscripciones viejas y avisos de hace más de 3 horas.
--   También borra del historial de pg_cron lo de hace más de 7 días, para que no crezca.
--
-- Medicina no necesita segundos: un aviso puede salir hasta 1 minuto tarde.

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

select cron.schedule('med-avisos', '* * * * *', $job$
  select net.http_post(
    url := 'https://anxlfgusyvubstldzyvr.supabase.co/functions/v1/med-avisos',
    headers := jsonb_build_object('content-type', 'application/json',
      'x-avisos-reloj', (select s.decrypted_secret from vault.decrypted_secrets s where s.name = 'med_avisos_reloj')),
    body := '{"v":1}'::jsonb,
    timeout_milliseconds := 60000)
  where exists (select 1 from public.med_avisos_cola c where c.prox <= now() + interval '5 seconds');
$job$);

select cron.schedule('med-avisos-limpieza', '17 10 * * *', $job$
  select public.med_avisos_limpiar();
  delete from cron.job_run_details d
   where d.jobid in (select j.jobid from cron.job j where j.jobname in ('med-avisos', 'med-avisos-limpieza'))
     and d.end_time < now() - interval '7 days';
$job$);
