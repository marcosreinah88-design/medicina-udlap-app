# Avisos al cel

Desde el 28 dic 2026 los avisos salen de **Supabase**, igual que en la app de Fitness. Ya no dependen de cron-job.org.

1. La app del cel (`tools-avisos/avisos.js` → `site/avisos.js`) sube su suscripción push y la **hora** de cada aviso de los
   próximos 31 días, con un código al azar. El texto se queda en el cel (IndexedDB `med-avisos`).
2. Un reloj dentro de la base (`tools-avisos/reloj.sql`, cada minuto) revisa si toca alguno. Solo entonces llama a la función
   `med-avisos` (`tools-avisos/funcion/`), que lo manda. Si el envío falla, lo reintenta cada 2 minutos hasta por 3 horas.
3. `sw.js` recibe el código, busca el texto en el cel y muestra el aviso.

## Instalar (una sola vez)
1. Supabase → SQL Editor: pegar `tools-avisos/avisos.sql` y luego `tools-avisos/reloj.sql`. Se pueden repetir sin romper nada.
2. Desplegar `tools-avisos/funcion/` como función `med-avisos`, con «Verify JWT» **apagado** (revisa ella misma la contraseña del reloj).
   Las llaves de envío se crean solas y viven en Vault: no hay nada que copiar.
3. En el cel: botón de sincronizar → «Activar avisos» → «Mandar aviso de prueba» y cerrar la app.

## Límites
- Lo que se agrega en la Mac llega a la cola cuando se abre la app en el cel.
- 200 avisos por aparato y 2000 aparatos (`med_avisos_guardar`). Un aparato que no abre la app en 60 días se borra.
- La base es compartida con Comunidad y APP-MED: todo lo de aquí empieza con `med_avisos_`.
- Si el proyecto gratis de Supabase se pausa por falta de uso, los avisos paran hasta reactivarlo.

## Sistema viejo
`avisos.yml` y `tools-push/` (GitHub Actions) siguen solo para un cel que todavía no se cambió: al tocar «Activar avisos», ese cel sale
de la lista vieja. Cuando el cambio esté confirmado se pueden borrar los dos y el trabajo de cron-job.org.

## Pruebas
`node --test tools-avisos/test-base.mjs` · `node --experimental-strip-types tools-avisos/test-webpush.mjs` · `node tools-avisos/test-cliente.js`
