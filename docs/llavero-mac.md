# Avisos del llavero en la app de Mac (1.5.1)

**Problema.** Cada vez que se abría la app, macOS pedía la contraseña para «Medicina UDLAP Safe Storage».
Ese aviso no lo pide nuestro código: la app nunca usó `safeStorage` ni el llavero. Lo pide Chromium (dentro de Electron)
para cifrar sus **cookies**. Como la app va firmada solo ad-hoc (`codesign --sign -`), «Permitir siempre» no se queda.

**Arreglo.** `main.js` agrega `app.commandLine.appendSwitch("use-mock-keychain")` antes de todo. Chromium usa su llavero
de prueba y ya no le pregunta a macOS.

**¿Se pierde seguridad o datos?** No en la práctica:
- La clave de sincronización (ghp_) y todos los datos viven en el `localStorage` de la página, que Chromium nunca cifró con el
  llavero. El gist sigue cifrado con AES-256-GCM (llave HKDF de la clave), igual que antes.
- Lo único que cifraba el llavero eran cookies, y la app no usa cookies (todo va por `app://` y la API de GitHub/Gemini con
  encabezados). Las cookies viejas, si había, se descartan solas.

Opciones descartadas: archivo de llave local (no hace falta: no hay nada nuestro que cifrar con el llavero); firma con
certificado autofirmado fijo (funciona, pero exige crear y cuidar un certificado y no quita el primer aviso de cada versión);
cuenta de Apple Developer (de paga).

**Cómo se arma el zip.** El zip guarda la app sin `asar`; basta con cambiar dentro del zip existente
`Contents/Resources/app/main.js`, `Contents/Resources/app/package.json` y `Contents/Info.plist` (versión) con `zip`, y revisar
`unzip -t` + sha256 tras copiarlo a project-files. Parche rápido para una app ya instalada: `apps/parche-1.5.1/`
(main.js + `Quitar-avisos-llavero.command`, que copia main.js, vuelve a firmar ad-hoc y abre la app).
