# LÉEME PRIMERO si vas a copiar este juego a otra app

Leyenda pedida por Marcos (24 dic 2026). Es para la persona o la IA que lleve este código a la app que se va a vender. **Las dos apps usan la misma base: así quien juega en una juega con quien está en la otra.**

## A dónde se conecta

| Dato | Valor |
|---|---|
| Dirección de la base | `https://anxlfgusyvubstldzyvr.supabase.co` |
| Clave pública | `sb_publishable_fF6qxjPp8MI8svMrI2bUNw_nnTNO-Gl` |
| Cómo se llama | `POST <dirección>/rest/v1/rpc/<función>`, cuerpo `{"p": {…}}`, clave solo en el encabezado `apikey` |

La clave pública está hecha para verse en el navegador: no abre las tablas, solo permite llamar a las funciones de la lista. **Nunca pongas aquí ni en la otra app** la clave secreta (`sb_secret_…`), la `service_role` ni la contraseña de la base. No hacen falta.

## Pasos

1. Copia la carpeta `tools-comunidad/web/` completa, por ejemplo a `comunidad/`. Deja fuera `armar.mjs` y `vercel.json`.
2. Cambia `config.js` de la copia por esto:

   ```js
   window.COMUNIDAD = {
     url: 'https://anxlfgusyvubstldzyvr.supabase.co',
     clave: 'sb_publishable_fF6qxjPp8MI8svMrI2bUNw_nnTNO-Gl',
     volver: '../index.html',   // a dónde regresa la flecha del juego en tu app
     publica: ''                // dirección completa de esta copia, terminada en /: la usan los links para invitar
   };
   ```

3. Si la app tiene política de contenido (CSP), permite `connect-src 'self' https://anxlfgusyvubstldzyvr.supabase.co`. La lista completa que usa el juego está en `web/vercel.json`.
4. Pon un botón que abra `comunidad/index.html`.
5. Prueba un reto entre las dos apps con dos personas del mismo grupo.

`integra.py` hace todo esto para la app personal: sirve de ejemplo.

## Para que jueguen juntos

- Juegan juntas las personas del **mismo grupo**. Se entra con el link de invitación del grupo (termina en `#g=…`), que manda quien lo administra. El link sirve en cualquiera de las dos apps: basta cambiar la dirección que va antes del `#`.
- Quien ya tiene personaje entra en la otra app con «Ya tengo un código» y su código personal. Conserva nivel, puntos y bancos.
- Los bancos públicos se ven en todos los grupos y en las dos apps.

## Lo que NO hay que hacer

- **No crear otra base** ni correr `base.sql`, `semilla.py` o las migraciones desde la otra app. Con otra base no podrían jugar juntos, y volver a cargarlas aquí puede dañar la que ya se usa.
- **No cambiar la base desde la otra app.** Los cambios se hacen en este repo (`base.sql` más una migración nueva) y con el visto bueno de Marcos. Si cambia una función, las dos apps lo notan.
- **No copiar nada más de este repo a la app de venta.** El resto es la app personal y tiene material con derechos de otros (AnKing, CTO, Dr. Leal, apuntes de clase). La carpeta `web/` no lo tiene.
- No escribir en el código invitaciones ni códigos personales.

## Antes de abrirla al público o cobrar

- Permiso de Marcos para invitar gente: hoy es una prueba solo para él.
- Un médico debe revisar las 690 preguntas de gastroenterología que ya están en la base, y hay que confirmar que su origen permite venderlas. Salieron de la guía de la app personal.
- Revisar el plan de Supabase: el gratis tiene límites y se pausa si nadie lo usa en cerca de una semana.
- Aviso de privacidad: la base guarda apodo, personaje, respuestas y puntos; no guarda nombre, correo ni teléfono.

## Mantener la copia al día

El juego se sigue mejorando aquí. Para actualizar la otra app, vuelve a copiar `web/` y conserva solo tu `config.js`. Detalles de funciones y reglas: `LEEME.md`.
