# Paisajes por estado

31 escenas en 3D (Puebla usa `../terreno`), dibujadas por código con Blender como módulo de Python. Nada se descarga: relieve,
edificios, plantas y agua salen de funciones propias.

1. Entorno (una vez, fuera del repo): Python 3.13, `pip install bpy pillow numpy scikit-image`.
2. Borrador: `python corre.py sin tab --borrador --horas day --sale out`. Final: `python corre.py todos --sale fin` (4 horas × compu y cel; cerca de 5 min por estado en 4 núcleos).
3. Pasar a la app, desde la raíz del repo: `python tools-paisaje/estados/post.py <carpeta fin> site [ids]`. Escribe
   `site/img/estados/<id>-A|M.webp` (4 horas apiladas), `mini.webp` (miniaturas) y `site/estados.js` (nombres, siluetas y letrero).
4. `python3 tools-paisaje/patch_paisaje.py` y firmar.

- `kit.py`: cámara, luz por hora, bruma, terreno, agua y plantas. `AIRE` da alto extra al estado que lo necesita.
- `edificios.py`: casas, iglesias, pirámides, torres. `escenas_*.py`: una función por estado.
- `lista.py`: nombre, lugar y posición del letrero. `mob=(centro, ancho)` en cada escena es lo que se ve en el cel.
