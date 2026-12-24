// Limpieza diaria (cron de Vercel): borra las listas viejas aunque nadie cree una guardia nueva.
import { almacen } from "./g.js";

export async function GET(request) {
  const clave = process.env.CRON_SECRET;
  if (!clave || request.headers.get("authorization") !== `Bearer ${clave}`) return new Response(null, { status: 401 });
  try {
    await almacen.limpia();
    return new Response("ok");
  } catch (x) {
    console.error("limpieza:", (x && x.name) || "error");
    return new Response(null, { status: 500 });
  }
}
