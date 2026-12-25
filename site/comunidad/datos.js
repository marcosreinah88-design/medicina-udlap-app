/* Cliente de la comunidad: llama a las funciones rpc y guarda el código personal.
   Expone window.ComunidadDatos.crea({url, clave, guarda, fetch}). */
(function () {
  'use strict';

  var CLAVES = ['codigo', 'invitacion', 'apodo', 'lleno', 'permiso', 'datos', 'tope', 'no_existe'];
  var KEY = 'comunidad.k';

  function error(clave) {
    var e = new Error(clave);
    e.clave = clave;
    return e;
  }

  function almacen() {
    try { return window.localStorage; } catch (e) { return null; }
  }

  function crea(opt) {
    opt = opt || {};
    var base = String(opt.url || '').replace(/\/+$/, '');
    var clave = opt.clave || '';
    var guarda = opt.guarda || almacen();
    var mem = null;
    var f = opt.fetch || function () { return window.fetch.apply(window, arguments); };

    function codigo() {
      try { return guarda ? guarda.getItem(KEY) : mem; } catch (e) { return mem; }
    }

    function ponCodigo(k) {
      mem = String(k);
      try { if (guarda) guarda.setItem(KEY, mem); } catch (e) { /* sin almacenamiento: solo en memoria */ }
    }

    function olvida() {
      mem = null;
      try { if (guarda) guarda.removeItem(KEY); } catch (e) { /* nada que borrar */ }
    }

    // `espera` (ms): corta la llamada si la red se queda colgada y la reporta como «red».
    function llama(nombre, p, espera) {
      var corte = espera && window.AbortController ? new AbortController() : null;
      var reloj = corte ? setTimeout(function () { corte.abort(); }, espera) : null;
      var fin = function () { clearTimeout(reloj); };
      var r = pide(nombre, p, corte && corte.signal);
      r.then(fin, fin);
      return r;
    }

    function pide(nombre, p, senal) {
      var cuerpo = {};
      var k;
      var prop;
      p = p || {};
      for (prop in p) {
        if (Object.prototype.hasOwnProperty.call(p, prop)) cuerpo[prop] = p[prop];
      }
      k = codigo();
      if (k && cuerpo.k === undefined) cuerpo.k = k;

      var cab = { 'Content-Type': 'application/json' };
      if (clave) {
        cab.apikey = clave;
        // Las claves nuevas de Supabase (sb_publishable_…) van solo en apikey; las viejas son un JWT y van en los dos.
        if (clave.indexOf('eyJ') === 0) cab.Authorization = 'Bearer ' + clave;
      }

      var pedido;
      try {
        pedido = f(base + '/rest/v1/rpc/' + encodeURIComponent(nombre), {
          method: 'POST',
          headers: cab,
          body: JSON.stringify({ p: cuerpo }),
          signal: senal || undefined
        });
      } catch (e) {
        return Promise.reject(error('red'));
      }

      return Promise.resolve(pedido).then(function (res) {
        return res.text().then(null, function () { throw error('red'); }).then(function (texto) {
          var j = null;
          try { j = texto ? JSON.parse(texto) : null; } catch (e) { j = null; }
          if (res.ok) return j || {};
          if (res.status >= 500) throw error('red');
          var msg = j && j.message;
          if (CLAVES.indexOf(msg) >= 0) throw error(msg);
          throw error('datos');
        });
      }, function () {
        throw error('red');
      });
    }

    return {
      llama: llama,
      codigo: codigo,
      ponCodigo: ponCodigo,
      olvida: olvida
    };
  }

  window.ComunidadDatos = { crea: crea };
})();
