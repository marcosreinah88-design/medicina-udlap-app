# Edición de venta

`site/` es la **edición personal** de Marcos (app de Mac, cel y artefacto) y no se toca.
La edición de venta se **arma** a partir de `site/` con `armar.py` y se guarda **fuera del repo**
(es contenido privado: va a un repo o servidor privado, nunca a este repo público).

```
python3 tools-venta/armar.py ~/venta            # o cualquier carpeta fuera del repo
python3 tools-venta/armar.py ~/venta --marca "Otro nombre"
```

## Edición personal (13 dic 2026)
Marcos pidió quitar la UDLAP también de su app. `python3 tools-venta/armar.py site --personal --colores-originales` aplica lo
mismo a `site/` en su lugar, pero **conserva** las cadenas internas de las que depende su app: descripción
del gist y nombre del archivo de sincronización, sal del cifrado de sync y de AnKing/Leal, llave
`carrera-cal-udlap` y el enlace de los avisos a su repo. Si cambiaran, la sincronización entre aparatos
crearía un gist nuevo y los mazos cifrados no se abrirían. Luego: `python3 tools-subrayar/firmar.py <clave.pem>`.
Desde el 23 dic 2026 las fuentes que generan texto visible (`tools-i18n/en.tsv`, `tools-s12`, `tools-plan`, `tools-s7`…) tampoco la traen, y
`python3 tools-venta/revisar.py` (corre en cada PR) falla si vuelve a aparecer en `site/`.

Marcos pidió (13 dic 2026) **conservar la paleta verde y naranja** en su app: por eso `--colores-originales` (el logo también sale en verde y naranja). Sin esa opción, la edición de venta cambia a azul marino y frambuesa.

## Qué hace hoy (paso 1, dic 2026): quitar la UDLAP
- Textos: «UDLAP», «Médico Cirujano UDLAP», «Medicina UDLAP» (→ marca), mínima UDLAP, claves LMR…, lema
  *Sapientiae dilectione augebitur nos*, «Escudo de la UDLAP», también en comentarios, avisos,
  sincronización y en `i18n-en.js`.
- Portada: sin banda «UDLAP · Cholula, Puebla», sin la palabra UDLAP dibujada en el trazo de ECG, sin lema.
- Blackboard, calendario escolar UDLAP y partidos de los Aztecas: datos vacíos y tarjetas escondidas.
- Escudo → logo propio: `logo.svg` (sello) → `img/logo.jpg`, pantalla de carga y arranque del iPhone; `logo-icono.svg` →
  íconos 180/192/512; `logo-chico.svg` → `img/logo-chico.jpg` (encabezado de guías y pie).
- Logo desde el 22 dic 2026: escudo con la M y la serpiente que forma la R. Se redibuja con `generar_logo.py`;
  ícono de la app de Mac (`icon.png`, `icon.icns`) con `icono_mac.py`.
- Colores: verde UDLAP → azul marino, naranja UDLAP → frambuesa (solo tonos intensos; el cielo y el
  volcán no cambian).
- `manifest.json` nuevo **sin firma** (no es la app de Marcos). Sin `manifest.sig` ni `img/udlap.jpg`.
- Al final busca «udlap», el escudo, el lema, Aztecas, etc. en todos los archivos de texto; si queda algo
  lo lista y sale con error.

## Pendiente (ver el informe «Moat y riesgos legales»)
- Quitar AnKing, Dr. Leal, repetidas que los cruzan, sección CTO y botón AMBOSS.
- Reescribir guías hechas con diapositivas; revisar Psiquiatría (trabajo en equipo).
- Avisos push: hoy dependen del repo personal; la edición de venta necesita su propio servidor.
- El nombre del repo (`medicina-udlap-app`) y la URL de GitHub Pages siguen con «udlap».
