// Adaptador de Vercel para la conexión con Google Drive. La lógica está en ../lib/drive.js.
import { crear } from "../lib/drive.js";

const manejar = crear({ id: process.env.GOOGLE_CLIENT_ID, secreto: process.env.GOOGLE_CLIENT_SECRET });

export const GET = (request) => manejar(request);
export const POST = (request) => manejar(request);
