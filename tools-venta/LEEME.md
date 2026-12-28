# Edición de venta

`site/` es la **edición personal** de Marcos (app de Mac, cel y artefacto) y no se toca.
La edición de venta se **arma** a partir de `site/` con `armar.py` y se guarda **fuera del repo**
(es contenido privado: va a un repo o servidor privado, nunca a este repo público).

```
python3 tools-venta/armar.py ~/venta            # o cualquier carpeta fuera del repo
python3 tools-venta/armar.py ~/venta --marca "Otro nombre"
```

## Edición personal
Marcos pidió (13 y 23 dic 2026) que ni su app ni el repo mencionen a la universidad. Se conservan solo las cadenas
de las que depende la app (`INTERNAS` en `armar.py`: descripción del gist y nombre del archivo de sincronización, sal
del cifrado de sync y de AnKing/Leal, llave del calendario y enlace de los avisos al repo), el nombre del repo y el de
la app de Mac. Si cambiaran, se crearía un gist nuevo, los mazos cifrados no se abrirían o la Mac dejaría de
actualizarse. `python3 tools-venta/revisar.py` corre en cada PR y falla si vuelve a aparecer.
Para poner el logo en `site/`: `python3 tools-venta/armar.py site --personal --colores-originales` y luego
`python3 tools-subrayar/firmar.py <clave.pem>`.

Marcos pidió (13 dic 2026) **conservar la paleta verde y naranja** en su app: por eso `--colores-originales` (el logo también sale en verde y naranja). Sin esa opción, la edición de venta cambia a azul marino y frambuesa.

## Qué hace hoy (paso 1, dic 2026)
- Llaves internas (gist, sal de cifrado, calendario) → neutras, solo en la edición de venta.
- Logo propio: `logo.svg` (sello) → `img/logo.jpg`, pantalla de carga y arranque del iPhone; `logo-icono.svg` →
  íconos 180/192/512; `logo-chico.svg` → `img/logo-chico.jpg` (encabezado de guías y pie).
- Logo desde el 22 dic 2026: escudo con la M y la serpiente que forma la R. Se redibuja con `generar_logo.py`;
  desde el 26 dic 2026 el aro dice «Scientia et ars · MMXXVI» en chico (antes, su nombre y «Medicina»);
  ícono de la app de Mac (`icon.png`, `icon.icns`) con `icono_mac.py`.
- Colores: verde → azul marino, naranja → frambuesa (solo tonos intensos; el cielo y el
  volcán no cambian).
- `manifest.json` nuevo **sin firma** (no es la app de Marcos). Sin `manifest.sig`.
- Al final busca a la universidad (`MALAS`) en todos los archivos de texto; si queda algo lo lista y sale con error.

## Pendiente (ver el informe «Moat y riesgos legales»)
- Quitar AnKing, Dr. Leal, repetidas que los cruzan, sección CTO y botón AMBOSS.
- Reescribir guías hechas con diapositivas; revisar Psiquiatría (trabajo en equipo).
- Avisos push: hoy dependen del repo personal; la edición de venta necesita su propio servidor.
- El nombre del repo (`medicina-udlap-app`) y la URL de GitHub Pages siguen con el nombre viejo.
