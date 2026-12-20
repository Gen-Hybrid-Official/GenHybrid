import { createClient } from "@supabase/supabase-js";
import webpush from "web-push";
import { FDAYS, FSTART } from "@/lib/app/data";

/**
 * Aviso diario de La Forja (Vercel Cron, todos los días a las 19:00 de Madrid).
 * Solo manda mientras dura el reto. Lo puede llamar Vercel Cron (con CRON_SECRET) y nadie más.
 * Necesita: NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, CRON_SECRET y SUPABASE_SERVICE_ROLE_KEY.
 */
const MENSAJES = [
  "Tu reto de hoy en La Forja te espera. Un paso más hacia Gen H.",
  "¿Ya has hecho tu reto de hoy? Enciende un gen más.",
  "La Forja no espera: registra tu entreno y sigue encendiendo genes.",
];

export async function GET(request: Request) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto || request.headers.get("authorization") !== `Bearer ${secreto}`) {
    return new Response("No autorizado", { status: 401 });
  }
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, servicio = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!pub || !priv || !url || !servicio) return Response.json({ enviados: 0, motivo: "faltan variables" });

  // Día del reto en Madrid (0 = 21 de diciembre)
  const hoy = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Madrid" }));
  const [y, m, d] = FSTART.split("-").map(Number);
  const dia = Math.floor((Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()) - Date.UTC(y, m - 1, d)) / 864e5);
  if (dia < 0 || dia >= FDAYS) return Response.json({ enviados: 0, motivo: "fuera de La Forja" });

  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:genhybrid.official@gmail.com", pub, priv);
  const db = createClient(url, servicio, { auth: { persistSession: false } });
  const { data: subs, error } = await db.from("push_suscripciones").select("id, endpoint, p256dh, auth");
  if (error) return Response.json({ enviados: 0, motivo: error.message }, { status: 500 });

  const aviso = JSON.stringify({ title: "La Forja · Gen Hybrid", body: MENSAJES[dia % MENSAJES.length], url: "/app/forja" });
  let enviados = 0;
  const caducadas: string[] = [];
  await Promise.all(
    (subs ?? []).map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, aviso, { TTL: 6 * 3600 });
        enviados++;
      } catch (e) {
        const st = (e as { statusCode?: number }).statusCode;
        if (st === 404 || st === 410) caducadas.push(s.id); // el móvil quitó el permiso o desinstaló la app
      }
    }),
  );
  if (caducadas.length) await db.from("push_suscripciones").delete().in("id", caducadas);
  return Response.json({ enviados, caducadas: caducadas.length });
}
