// Página para compañeros: abre la lista con el link (#g=<secreto>). Sin cuenta ni app.
(function () {
  "use strict";
  // Vuelta de Google al conectar la carpeta: se quita el código de la barra.
  if (/[?&]state=ge\./.test(location.search)) {
    window.__GUARDIA_VUELTA = location.search;
    history.replaceState(null, "", location.pathname + location.hash);
  }
  var caja = document.getElementById("caja");
  var pantalla = null;
  var vigila = null;

  function secretoDeHash() {
    try {
      return (window.GuardiaDatos && GuardiaDatos.secretoDe(location.href)) || null;
    } catch (e) {
      return null;
    }
  }

  // La guardia está guardada en este aparato con ese secreto.
  function entro(s) {
    try {
      var g = JSON.parse(localStorage.getItem("guardia-equipo") || "null");
      return !!(g && g.sec === s);
    } catch (e) {
      return false;
    }
  }

  // Quita el secreto de la barra solo cuando ya se entró; si no, se queda.
  function quitaHash() {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  }

  function vigilaEntrada(s) {
    if (vigila) { clearInterval(vigila); vigila = null; }
    if (entro(s)) { quitaHash(); return; }
    var veces = 0;
    vigila = setInterval(function () {
      veces++;
      if (entro(s) || veces > 600) {
        clearInterval(vigila);
        vigila = null;
        if (entro(s)) quitaHash();
      }
    }, 1500);
  }

  function monta() {
    if (pantalla) { pantalla.quita(); pantalla = null; }
    caja.textContent = "";
    if (!window.GuardiaEquipo) {
      caja.textContent = "No se pudo cargar la página. Revisa tu conexión y vuelve a intentar.";
      return;
    }
    var secreto = secretoDeHash();
    var op = {
      url: location.origin,
      app: false,
      puedeRed: true,
      ir: function () {},
      salir: function () {},
      abreMotivo: null,
      nombreMotivo: null
    };
    if (secreto) op.secreto = secreto;
    pantalla = GuardiaEquipo.monta(caja, op);
    if (secreto) vigilaEntrada(secreto);
  }

  window.addEventListener("hashchange", monta);
  monta();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(function () {});
  }
})();
