# Secretos (solo nombres)

Aquí NO hay ningún valor. Cópialos tú por un canal privado (memoria USB, AirDrop, gestor de contraseñas). Nunca los pegues en el repo, en un issue o en un PR.

| Nombre | Dónde está hoy | ¿Hay que moverlo? |
|---|---|---|
| Clave privada de firma (`clave-privada-firma.pem`) | Archivos del proyecto viejo: `apps/firma/` (junto a `clave-publica-firma.pem` y `LEEME.txt`) | **Sí**: súbela a los archivos del proyecto nuevo (privados). Sin ella no se pueden firmar actualizaciones de la app de Mac. Si se pierde, hay que sacar una app nueva con otra clave. |
| Clave de AnKing / Dr. Leal / grupos de repetidas (`anking-clave.txt`) | Archivos del proyecto viejo: `apps/anking-clave.txt`; también ya pegada en tus aparatos (`carrera-anking-clave`) | **Sí**: súbela a los archivos del proyecto nuevo. Sin ella no se pueden regenerar los mazos cifrados. |
| Clave de GitHub para la sincronización (`ghp_…`, scope gist) | Pegada en la Mac y el cel; mismo valor en el secreto de repo `MED_SYNC` | No: vive en tus aparatos y en GitHub. |
| `MED_SYNC` | Secreto del repo en GitHub (Settings → Secrets → Actions) | No. |
| `MED_BARK` | Secreto del repo en GitHub (clave de la app Bark del iPhone) | No. |
| Token de cron-job.org (fine-grained, Actions R/W) | En tu cuenta de cron-job.org (y en GitHub como token) | No. |
| Clave de Gemini (Asistente) | Pegada en la app | No. |
| Calificaciones (kardex) y horario | Archivos del proyecto viejo: `medicina/kardex-para-pegar.txt`, `medicina/horario-para-pegar.txt`; y en tus aparatos | Opcional: solo si quieres tenerlos a mano en el proyecto nuevo (privado). Nunca al repo. |
| Semilla de CTO (`seed-cto.json`) | Solo dentro de la app de Mac | No. |
