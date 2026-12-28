// Conexión con Google Drive: cambia el código por llaves y las renueva. No guarda ni registra nada.
// El secreto del cliente vive solo en las variables de Vercel. Los archivos nunca pasan por aquí.
const TOKEN = "https://oauth2.googleapis.com/token";
const REVOCA = "https://oauth2.googleapis.com/revoke";
const APP = "https://marcosreinah88-design.github.io";
const WEB = "https://guardia-equipo.vercel.app";
const REGRESOS = [APP + "/medicina-udlap-app/app.html", WEB + "/"];
const TXT = /^[\x21-\x7e]{1,2048}$/;

export function crear({ id, secreto, pide = fetch, extra = [] } = {}) {
  const origenes = [APP, WEB, ...extra];
  const regresos = [...REGRESOS, ...extra.map((o) => o + "/")];
  const activo = !!(id && secreto);
  return async function manejar(req) {
    const o = req.headers.get("origin");
    const cabs = {
      "content-type": "application/json; charset=utf-8", "cache-control": "no-store",
      "x-content-type-options": "nosniff", vary: "Origin",
    };
    if (o && origenes.includes(o)) cabs["access-control-allow-origin"] = o;
    const di = (s, j) => new Response(JSON.stringify(j), { status: s, headers: cabs });
    if (req.method === "GET") return di(200, { id: activo ? id : "" });
    if (req.method !== "POST") return di(405, { error: "Método no permitido" });
    if (!o || !origenes.includes(o)) return di(403, { error: "Origen no permitido" });
    if (!activo) return di(503, { error: "Drive no está activo" });
    let b;
    try {
      const t = await req.text();
      if (t.length > 8000) return di(413, { error: "Demasiado grande" });
      b = JSON.parse(t);
    } catch { return di(400, { error: "Petición no válida" }); }
    const ok = (v) => typeof v === "string" && TXT.test(v);
    const campos = { client_id: id, client_secret: secreto };
    if (b && b.a === "code" && ok(b.code) && ok(b.v) && regresos.includes(b.r)) {
      Object.assign(campos, { grant_type: "authorization_code", code: b.code, code_verifier: b.v, redirect_uri: b.r });
    } else if (b && b.a === "ref" && ok(b.rt)) {
      Object.assign(campos, { grant_type: "refresh_token", refresh_token: b.rt });
    } else if (!(b && b.a === "rev" && ok(b.rt))) return di(400, { error: "Petición no válida" });
    try {
      const r = await pide(b.a === "rev" ? REVOCA : TOKEN, {
        method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(b.a === "rev" ? { token: b.rt } : campos).toString(),
      });
      if (b.a === "rev") return di(200, { ok: r.ok });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        // Solo el código de error de Google: nunca llaves.
        console.error("drive:", String(j.error || r.status).slice(0, 40));
        return j.error === "invalid_grant" ? di(401, { error: "Hay que conectar otra vez" }) : di(502, { error: "Google no respondió" });
      }
      return di(200, { at: j.access_token, dura: Number(j.expires_in) || 3600, scope: j.scope || "", ...(b.a === "code" ? { rt: j.refresh_token || "" } : {}) });
    } catch (x) {
      console.error("drive:", (x && x.name) || "error");
      return di(502, { error: "Google no respondió" });
    }
  };
}
