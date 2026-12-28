# Arte de las calculadoras (`tools-calc/arte/*.js`)

build.py junta estos archivos (orden alfabético) DESPUÉS de las definiciones y ANTES de motor.src.js, dentro de la misma función,
con `var ARTE={};var CUERPO="";` ya declarados. Cada archivo SOLO asigna:

```js
ARTE["Cardiología"]={
  color:"#b23a2a",      // acento principal de la especialidad (familia verde de la marca / naranja / ámbar / terracota / verde azulado; nada neón)
  tinta:"#5a1d15",      // versión oscura del acento (texto sobre fondo claro, contraste AA)
  suave:"#fbe9e4",      // fondo muy claro de la especialidad
  lema:"Corazón y circulación",          // subtítulo corto
  icono:'<svg viewBox="0 0 24 24" …>…</svg>',  // ícono de línea 24×24, stroke="currentColor", fill="none", stroke-width 1.8
  patron:'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140">…</svg>',
        // mosaico repetible (los bordes deben empatar), solo trazos finos en un solo color #000 (el motor lo tiñe y le baja la opacidad)
  banner:'<svg viewBox="0 0 640 200" …>…</svg>'
        // ilustración decorativa propia de la materia (SVG inline, sin imágenes externas, sin <script>, sin texto).
        // Usa var(--a) para el acento, var(--a2) para el oscuro y var(--s) para el claro (el motor las define), más blanco.
        // Clases opcionales para animar: .mc-pulso (latido/respiración), .mc-flujo (trazo que corre con stroke-dashoffset).
};
CUERPO='<svg …>';   // solo en cuerpo.js: el mapa del cuerpo (ver su brief)
```

Reglas: SVG válido (comillas simples por fuera, dobles por dentro), sin ids repetidos entre archivos (prefija ids con la especialidad),
nada de texto dentro de los SVG, nada de fotos ni URLs externas. Sobrio: es una página de estudio, no un videojuego.
