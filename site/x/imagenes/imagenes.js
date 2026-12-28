/* Banco de imágenes médicas. Prefijo de clase im-.
   Datos: indice.json al abrir (o window.IMAGENES_INDICE en el artefacto) y <categoría>.json al practicarla.
   Avance: localStorage "carrera-banco-imagenes" = {v:1, r:{id:{u: última vez, n: intentos, ok: 0|1}}}.
   El tema y los créditos (el título del artículo lo diría) se muestran hasta responder.
   Los textos de los datos van siempre con textContent. */
(function () {
  "use strict";
  var KEY = "carrera-banco-imagenes";
  var LETRAS = "ABCDE";
  var EXAMENES = [["todos", "Todos"], ["enarm", "ENARM"], ["mir", "MIR"], ["usmle", "USMLE"]];
  var TIPO = { ecg: "Electrocardiograma", radiologia: "Imagen radiológica", dermatologia: "Fotografía clínica", histologia: "Imagen de microscopio" };

  var root = null, indice = null, datos = {}, examen = "todos", sesion = null, sinEspacio = false;

  /* ---------- DOM ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = String(text);
    return e;
  }
  function boton(cls, text, fn) {
    var b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  }
  function parrafo(cls, etiqueta, text) {
    var p = el("p", cls);
    p.appendChild(el("b", "", etiqueta + " "));
    p.appendChild(document.createTextNode(text));
    return p;
  }
  function liga(text, url) {
    var a = el("a", "", text);
    if (/^https:\/\/\S+$/.test(url || "")) { a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; }
    return a;
  }
  function pintar(nodo, foco) {
    root.textContent = "";
    root.appendChild(nodo);
    window.scrollTo(0, 0);
    if (foco) foco.focus({ preventScroll: true });
  }
  function revolver(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ---------- datos y avance ---------- */
  function pedir(archivo) {
    return fetch(archivo, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    });
  }
  function cargar(id) {
    if (datos[id]) return Promise.resolve(datos[id]);
    return pedir(id + ".json").then(function (d) { datos[id] = d; return d; });
  }
  function leerAvance() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || "null");
      if (o && o.v === 1 && o.r && typeof o.r === "object") return o;
    } catch (e) {}
    return { v: 1, r: {} };
  }
  function anotar(id, bien) {
    try {
      var o = leerAvance(), antes = o.r[id] || { n: 0 };
      o.r[id] = { u: Date.now(), n: (antes.n || 0) + 1, ok: bien ? 1 : 0 };
      localStorage.setItem(KEY, JSON.stringify(o));
      sinEspacio = false;
    } catch (e) { sinEspacio = true; }
  }
  function delExamen(x) { return examen === "todos" || x === examen; }
  function cuenta(cats) {
    var r = leerAvance().r, c = { total: 0, hechas: 0, bien: 0 };
    cats.forEach(function (cat) {
      cat.p.forEach(function (p) {
        if (!delExamen(p[1])) return;
        c.total++;
        if (r[p[0]]) { c.hechas++; if (r[p[0]].ok) c.bien++; }
      });
    });
    return c;
  }

  /* ---------- inicio ---------- */
  function barra(parte, total) {
    var b = el("div", "im-barra"), s = el("span");
    s.style.width = (total ? Math.round(100 * parte / total) : 0) + "%";
    b.appendChild(s);
    return b;
  }
  function inicio(error, enfocar) {
    sesion = null;
    var pag = el("div", "im-pag"), cab = el("header", "im-cab");
    var h1 = el("h1", "", "Banco de imágenes médicas");
    h1.tabIndex = -1;
    cab.appendChild(h1);
    cab.appendChild(el("p", "", "Mira la imagen, responde y compara con lo que había que ver. Los casos son ficticios †; las imágenes son reales, de artículos con licencia libre que se citan al responder."));
    pag.appendChild(cab);
    if (error) {
      var av = el("p", "im-aviso", error);
      av.setAttribute("role", "alert");
      pag.appendChild(av);
      if (!indice) pag.appendChild(boton("im-btn lleno", "Reintentar", arrancar));
    }
    if (!indice) return pintar(pag, h1);

    var filtro = el("div", "im-filtro");
    filtro.setAttribute("role", "group");
    filtro.setAttribute("aria-label", "Examen");
    EXAMENES.forEach(function (x) {
      var b = boton("im-chip", x[1], function () { examen = x[0]; inicio("", x[0]); });
      b.setAttribute("aria-pressed", String(examen === x[0]));
      b.setAttribute("data-x", x[0]);
      filtro.appendChild(b);
    });
    pag.appendChild(filtro);

    var c = cuenta(indice.cat), fallas = c.hechas - c.bien;
    var acc = el("div", "im-acciones");
    acc.appendChild(boton("im-btn lleno", "Practicar todas mezcladas (" + c.total + ")", function () { practicar(indice.cat, "Todas mezcladas"); }));
    if (fallas) acc.appendChild(boton("im-btn", "Repasar las que fallé (" + fallas + ")", function () { practicar(indice.cat, "Repaso de falladas", true); }));
    pag.appendChild(acc);
    pag.appendChild(el("p", "im-tenue", c.hechas ? "Llevas " + c.hechas + " de " + c.total + ", con " + c.bien + (c.bien === 1 ? " acierto" : " aciertos") + " en el último intento." : "Todavía no has contestado ninguna."));

    var lista = el("ul", "im-cats");
    indice.cat.forEach(function (cat) {
      var k = cuenta([cat]), li = el("li"), b = boton("im-cat im-" + cat.id, "", function () { practicar([cat], cat.n); });
      b.appendChild(el("strong", "", cat.n));
      b.appendChild(el("span", "im-tenue", k.total + (k.total === 1 ? " imagen" : " imágenes") + " · " + (k.hechas ? k.hechas + (k.hechas === 1 ? " contestada, " : " contestadas, ") + k.bien + " bien" : "sin empezar")));
      b.appendChild(barra(k.hechas, k.total));
      if (!k.total) b.disabled = true;
      li.appendChild(b);
      lista.appendChild(li);
    });
    pag.appendChild(lista);
    pag.appendChild(el("p", "im-tenue", "Para estudiar, no para atender pacientes."));
    pintar(pag, enfocar ? filtro.querySelector('[data-x="' + enfocar + '"]') : h1);
  }

  /* ---------- práctica ---------- */
  function practicar(cats, titulo, soloFallas) {
    var espera = el("p", "im-aviso", "Cargando imágenes…");
    espera.setAttribute("role", "status");
    root.firstChild.appendChild(espera);
    Promise.all(cats.map(function (c) { return cargar(c.id); })).then(function (ds) {
      var r = leerAvance().r, grupos = [[], [], []]; /* nuevas, falladas, acertadas */
      ds.forEach(function (d) {
        d.preguntas.forEach(function (p) {
          if (!delExamen(p.x)) return;
          grupos[!r[p.id] ? 0 : r[p.id].ok ? 2 : 1].push({ p: p, cat: d });
        });
      });
      var items = soloFallas ? revolver(grupos[1]) : [].concat(revolver(grupos[0]), revolver(grupos[1]), revolver(grupos[2]));
      if (!items.length) return inicio("No hay preguntas con ese filtro.");
      sesion = { titulo: titulo, items: items, i: 0, resp: {}, orden: {} };
      preguntar();
    }, function () { inicio("No pude cargar las imágenes. Revisa tu conexión e intenta otra vez."); });
  }
  function actual() { return sesion.items[sesion.i]; }
  function siguiente() {
    if (sesion.i < sesion.items.length - 1) { sesion.i++; preguntar(); } else resultado();
  }
  function responder(k) {
    var p = actual().p;
    if (sesion.resp[p.id] !== undefined) return;
    sesion.resp[p.id] = sesion.orden[p.id][k];
    anotar(p.id, sesion.resp[p.id] === 0);
    preguntar(true);
  }
  function figura(it, hecha) {
    var p = it.p, f = el("figure", "im-fig"), b = boton("im-lupa", "", function () { ampliar(it, hecha, b); });
    var img = el("img");
    img.src = p.foto.s;
    img.width = p.foto.w;
    img.height = p.foto.h;
    img.alt = hecha ? p.i : TIPO[it.cat.id] + " de la pregunta. Su descripción aparece al responder.";
    img.addEventListener("error", function () {
      f.replaceChild(el("p", "im-aviso", "No se pudo cargar esta imagen. Revisa tu conexión y vuelve a abrir la pregunta."), b);
    });
    b.setAttribute("aria-label", "Ampliar imagen");
    b.appendChild(img);
    b.appendChild(el("span", "im-lupa-t", "Ampliar"));
    f.appendChild(b);
    if (hecha) f.appendChild(credito(p.foto.c));
    return f;
  }
  function credito(c) {
    var d = el("figcaption", "im-cred");
    d.appendChild(document.createTextNode("Imagen: " + c.autores.replace(/\.$/, "") + ". «"));
    d.appendChild(liga(c.titulo, "https://doi.org/" + c.doi));
    d.appendChild(document.createTextNode("». " + c.cita + " Licencia "));
    d.appendChild(liga(c.licencia, c.ligaLicencia));
    d.appendChild(document.createTextNode(". Cambios: " + (c.cambios ? c.cambios + "; " : "") + "convertida a WebP."));
    return d;
  }
  function opciones(p, elegida) {
    var g = el("div", "im-ops"), hecha = elegida !== undefined;
    g.setAttribute("role", "group");
    g.setAttribute("aria-label", "Opciones");
    sesion.orden[p.id].forEach(function (d, k) {
      var estado = !hecha ? "" : d === 0 ? " bien" : d === elegida ? " mal" : " otra";
      var caja = hecha ? el("div", "im-op" + estado) : boton("im-op", "", function () { responder(k); });
      caja.appendChild(el("span", "im-letra", hecha && d === 0 ? "✓" : hecha && d === elegida ? "✗" : LETRAS.charAt(k)));
      var t = el("span", "im-op-t");
      t.appendChild(el(hecha ? "b" : "span", "", p.o[d][0]));
      if (hecha) {
        if (d === 0 || d === elegida) t.appendChild(el("span", "im-sr", d === 0 ? " (correcta)" : " (tu respuesta)"));
        t.appendChild(el("span", "im-razon", p.o[d][1]));
      }
      caja.appendChild(t);
      g.appendChild(caja);
    });
    return g;
  }
  function preguntar(recien) {
    var it = actual(), p = it.p, n = sesion.items.length;
    if (!sesion.orden[p.id]) sesion.orden[p.id] = revolver(p.o.map(function (_, i) { return i; }));
    var elegida = sesion.resp[p.id], hecha = elegida !== undefined;
    var pag = el("div", "im-pag ancha"), top = el("div", "im-top");
    top.appendChild(boton("im-salir", "Salir", function () { if (Object.keys(sesion.resp).length) resultado(); else inicio(); }));
    top.appendChild(el("span", "im-tenue", (sesion.i + 1) + " de " + n));
    pag.appendChild(top);
    pag.appendChild(barra(sesion.i + (hecha ? 1 : 0), n));
    if (sinEspacio) {
      var av = el("p", "im-aviso", "No hay espacio para guardar tu avance en este aparato.");
      av.setAttribute("role", "alert");
      pag.appendChild(av);
    }

    var cuerpo = el("div", "im-cuerpo"), txt = el("section", "im-txt");
    cuerpo.appendChild(figura(it, hecha));
    txt.appendChild(el("p", "im-tenue", it.cat.n + " · " + p.x.toUpperCase()));
    txt.appendChild(el("p", "im-vineta", p.v));
    var h = el("h2", "", p.q);
    h.tabIndex = -1;
    txt.appendChild(h);
    var foco = h;
    if (hecha) {
      var res = el("p", "im-res " + (elegida === 0 ? "bien" : "mal"), (elegida === 0 ? "Correcto. " : "Incorrecto. ") + p.t + ".");
      res.tabIndex = -1;
      txt.appendChild(res);
      txt.appendChild(parrafo("im-ver", "Qué ver en la imagen.", p.i));
      if (recien) foco = res;
    }
    txt.appendChild(opciones(p, elegida));
    if (hecha) {
      txt.appendChild(parrafo("im-perla", "Para recordar.", p.e));
      var fu = el("p", "im-tenue", "Fuentes: ");
      p.f.forEach(function (k, i) {
        if (i) fu.appendChild(document.createTextNode(" · "));
        fu.appendChild(liga(it.cat.fuentes[k].t, it.cat.fuentes[k].u));
      });
      txt.appendChild(fu);
      txt.appendChild(boton("im-btn lleno", sesion.i < n - 1 ? "Siguiente" : "Ver resultado", siguiente));
    }
    cuerpo.appendChild(txt);
    pag.appendChild(cuerpo);
    pintar(pag, foco);
    /* En pantallas de una columna la respuesta queda debajo de la imagen: se lleva a la vista. */
    if (recien && window.innerWidth < 900) foco.scrollIntoView({ block: "start" });
    var prox = sesion.items[sesion.i + 1];
    if (prox) new Image().src = prox.p.foto.s;
  }

  /* ---------- imagen ampliada ---------- */
  function ampliar(it, hecha, origen) {
    var d = el("dialog", "im-zoom"), barraZ = el("div", "im-zoom-b"), marco = el("div", "im-zoom-m"), img = el("img"), z = 1;
    var foto = it.p.foto;
    d.setAttribute("aria-label", "Imagen ampliada");
    img.src = foto.s;
    img.alt = hecha ? it.p.i : TIPO[it.cat.id] + " de la pregunta, ampliada.";
    marco.tabIndex = 0;
    function ajustar(nuevo) {
      var cx = (marco.scrollLeft + marco.clientWidth / 2) / Math.max(1, marco.scrollWidth);
      var cy = (marco.scrollTop + marco.clientHeight / 2) / Math.max(1, marco.scrollHeight);
      z = Math.min(4, Math.max(1, nuevo));
      var base = Math.min(marco.clientWidth / foto.w, marco.clientHeight / foto.h);
      img.style.width = Math.floor(foto.w * base * z) + "px";
      marco.scrollLeft = cx * marco.scrollWidth - marco.clientWidth / 2;
      marco.scrollTop = cy * marco.scrollHeight - marco.clientHeight / 2;
      menos.disabled = z <= 1;
      mas.disabled = z >= 4;
      pct.textContent = Math.round(z * 100) + " %";
    }
    var menos = boton("im-btn", "−", function () { ajustar(z - 0.5); });
    var pct = el("span", "im-pct");
    var mas = boton("im-btn", "+", function () { ajustar(z + 0.5); });
    menos.setAttribute("aria-label", "Alejar");
    mas.setAttribute("aria-label", "Acercar");
    pct.setAttribute("role", "status");
    [menos, pct, mas, boton("im-btn lleno", "Cerrar", function () { d.close(); })].forEach(function (x) { barraZ.appendChild(x); });
    img.addEventListener("click", function () { ajustar(z >= 3 ? 1 : z + 1); });
    marco.appendChild(img);
    d.appendChild(barraZ);
    d.appendChild(marco);
    function alCambiar() { ajustar(z); }
    window.addEventListener("resize", alCambiar);
    d.addEventListener("close", function () {
      window.removeEventListener("resize", alCambiar);
      d.remove();
      origen.focus({ preventScroll: true });
    });
    root.appendChild(d);
    d.showModal();
    ajustar(1);
  }

  /* ---------- resultado ---------- */
  function resultado() {
    var hechas = sesion.items.filter(function (it) { return sesion.resp[it.p.id] !== undefined; });
    var malas = hechas.filter(function (it) { return sesion.resp[it.p.id] !== 0; });
    var bien = hechas.length - malas.length, pag = el("div", "im-pag");
    var h = el("h1", "", bien + " de " + hechas.length + (bien === 1 ? " acierto" : " aciertos"));
    h.tabIndex = -1;
    pag.appendChild(h);
    pag.appendChild(el("p", "im-tenue", sesion.titulo));
    if (malas.length) {
      pag.appendChild(el("h2", "", "Para repasar"));
      var ul = el("ul", "im-malas");
      malas.forEach(function (it) {
        var li = el("li"), img = el("img"), t = el("div");
        img.src = it.p.foto.s;
        img.alt = "";
        img.loading = "lazy";
        t.appendChild(el("b", "", it.p.t));
        t.appendChild(el("span", "", it.p.i));
        li.appendChild(img);
        li.appendChild(t);
        ul.appendChild(li);
      });
      pag.appendChild(ul);
    } else {
      pag.appendChild(el("p", "", "Todas bien en esta vuelta."));
    }
    var acc = el("div", "im-acciones"), titulo = sesion.titulo;
    if (malas.length) {
      acc.appendChild(boton("im-btn lleno", "Repetir estas " + (malas.length === 1 ? "(1)" : "(" + malas.length + ")"), function () {
        sesion = { titulo: titulo, items: revolver(malas), i: 0, resp: {}, orden: {} };
        preguntar();
      }));
    }
    acc.appendChild(boton(malas.length ? "im-btn" : "im-btn lleno", "Volver al inicio", function () { inicio(); }));
    pag.appendChild(acc);
    pintar(pag, h);
  }

  /* ---------- teclado: A–E o 1–5 responden ---------- */
  document.addEventListener("keydown", function (e) {
    if (!sesion || e.altKey || e.ctrlKey || e.metaKey || !/^[a-e1-5]$/i.test(e.key) || root.querySelector("dialog[open]") || !root.querySelector(".im-ops")) return;
    var k = /\d/.test(e.key) ? Number(e.key) - 1 : LETRAS.indexOf(e.key.toUpperCase());
    if (k < actual().p.o.length) responder(k);
  });

  function arrancar() {
    root.textContent = "";
    root.appendChild(el("p", "im-aviso", "Cargando…"));
    (window.IMAGENES_INDICE ? Promise.resolve(window.IMAGENES_INDICE) : pedir("indice.json")).then(function (d) {
      indice = d;
      inicio();
    }, function () { inicio("No pude cargar el banco. Revisa tu conexión e intenta otra vez."); });
  }
  /* El tema claro u oscuro es el que se eligió en la app; también si cambia con esta página abierta. */
  function tema() {
    var t = null;
    try { t = localStorage.getItem("carrera-theme"); } catch (e) {}
    if (t === "dark" || t === "light") document.documentElement.dataset.theme = t;
    else delete document.documentElement.dataset.theme;
  }
  tema();
  window.addEventListener("storage", function (e) { if (e.key === "carrera-theme") tema(); });
  root = document.getElementById("app");
  root.className = "im";
  arrancar();
})();
