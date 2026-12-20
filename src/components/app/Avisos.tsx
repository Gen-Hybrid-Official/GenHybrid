"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import { Icon } from "./Icon";

/**
 * Avisos de La Forja (notificaciones push).
 * - Pide permiso solo cuando la persona pulsa el botón (nunca al entrar).
 * - En iPhone solo funcionan con la app instalada en la pantalla de inicio (iOS 16.4 o posterior).
 * - La suscripción se guarda en Supabase (tabla push_suscripciones, cada uno solo ve las suyas).
 */
const CLAVE = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

type Soporte = "si" | "ios-sin-instalar" | "no";
const nada = () => () => {};
function soporte(): Soporte {
  const nav = navigator as Navigator & { standalone?: boolean };
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const instalada = window.matchMedia("(display-mode: standalone)").matches || !!nav.standalone;
  if (!CLAVE) return "no"; // sin claves en Vercel no se enseña nada
  if (ios && !instalada) return "ios-sin-instalar";
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window ? "si" : "no";
}

function aBytes(base64: string) {
  const b = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
}

type Estado = "cargando" | "activos" | "apagados" | "bloqueados";

export function Avisos() {
  const s = useSyncExternalStore<Soporte | null>(nada, soporte, () => null);
  const [estado, setEstado] = useState<Estado>("cargando");
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (s !== "si") return;
    let vivo = true;
    navigator.serviceWorker.ready
      .then((r) => r.pushManager.getSubscription())
      .then((sub) => {
        if (!vivo) return;
        if (Notification.permission === "denied") setEstado("bloqueados");
        else setEstado(sub ? "activos" : "apagados");
      })
      .catch(() => vivo && setEstado("apagados"));
    return () => {
      vivo = false;
    };
  }, [s]);

  if (!s || s === "no") return null;

  const activar = async () => {
    setOcupado(true);
    setError("");
    try {
      const permiso = await Notification.requestPermission();
      if (permiso !== "granted") {
        setEstado(permiso === "denied" ? "bloqueados" : "apagados");
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: aBytes(CLAVE!) }));
      const j = sub.toJSON();
      const { error: e } = await createClient()
        .from("push_suscripciones")
        .upsert({ endpoint: sub.endpoint, p256dh: j.keys?.p256dh, auth: j.keys?.auth }, { onConflict: "endpoint" });
      if (e) {
        await sub.unsubscribe();
        throw e;
      }
      setEstado("activos");
    } catch {
      setError("No hemos podido activarlos. Prueba otra vez en un rato.");
    } finally {
      setOcupado(false);
    }
  };

  const desactivar = async () => {
    setOcupado(true);
    setError("");
    try {
      const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
      if (sub) {
        await createClient().from("push_suscripciones").delete().eq("endpoint", sub.endpoint);
        await sub.unsubscribe();
      }
      setEstado("apagados");
    } catch {
      setError("No hemos podido desactivarlos. Prueba otra vez.");
    } finally {
      setOcupado(false);
    }
  };

  return (
    <section className="a-avisos" aria-labelledby="h-avisos">
      <div>
        <h2 id="h-avisos" className="a-h3">
          <Icon n="campana" size={18} /> Avisos de La Forja
        </h2>
        <p className="a-note">
          {s === "ios-sin-instalar"
            ? "En iPhone, los avisos llegan con la app instalada en tu pantalla de inicio. Instálala y actívalos desde aquí."
            : estado === "activos"
              ? "Activados. Te avisamos una vez al día, a las 19:00, mientras dure La Forja (21 dic – 6 ene)."
              : estado === "bloqueados"
                ? "Los tienes bloqueados en este navegador. Actívalos en los ajustes del navegador o del móvil."
                : "Un aviso al día, a las 19:00, para no perder tu reto. Solo mientras dure La Forja."}
        </p>
        {error && <p className="a-error">{error}</p>}
      </div>
      {s === "si" && estado === "apagados" && (
        <button type="button" className="a-btn" onClick={activar} disabled={ocupado}>
          {ocupado ? "Activando…" : "Activar avisos"}
        </button>
      )}
      {s === "si" && estado === "activos" && (
        <button type="button" className="a-link" onClick={desactivar} disabled={ocupado}>
          {ocupado ? "Quitando…" : "Desactivar avisos"}
        </button>
      )}
    </section>
  );
}
