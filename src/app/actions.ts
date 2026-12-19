"use server";

import { createClient } from "@/lib/supabase/server";
import { sendWelcomeEmail } from "@/lib/email/welcome";

export type WaitlistState = { status: "idle" | "ok" | "error"; message?: string };

const CAMINOS = new Set(["primera", "siguiente"]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function joinWaitlist(
  _prev: WaitlistState,
  formData: FormData,
): Promise<WaitlistState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const consent = formData.get("consent") === "on";
  const camino = String(formData.get("camino") ?? "");
  const origen = String(formData.get("origen") ?? "").slice(0, 200) || null;

  if (!EMAIL_RE.test(email) || email.length > 320) {
    return { status: "error", message: "Revisa tu email." };
  }
  if (!consent) {
    return { status: "error", message: "Marca la casilla para poder escribirte." };
  }
  if (!CAMINOS.has(camino)) {
    return { status: "error", message: "Algo ha fallado. Recarga la página y prueba otra vez." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("waitlist")
    .insert({ email, consent, camino, origen, entorno: process.env.VERCEL_ENV ?? "development" });

  // 23505 = el email ya estaba en la lista: para el usuario es un éxito.
  if (error && error.code !== "23505") {
    console.error("waitlist insert failed", error.code, error.message);
    return { status: "error", message: "No hemos podido apuntarte. Prueba otra vez en un momento." };
  }

  // Bienvenida solo en altas nuevas. Si el email falla, el alta ya está guardada.
  if (!error) {
    try {
      await sendWelcomeEmail(email, camino as "primera" | "siguiente");
    } catch (e) {
      console.error("welcome email error", e);
    }
  }
  return { status: "ok" };
}
