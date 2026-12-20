"use client";

/**
 * Datos de la webapp en Supabase (ver supabase/migrations/20261220150000_datos_y_sala.sql).
 *
 * - Guardado: el estado de cada cuenta se sube a `datos_app` (solo lo ve su dueño). El navegador guarda
 *   una copia para abrir al instante; al entrar se queda la versión más reciente de las dos.
 * - Sala: el alias, la ciudad y el gen van a `perfiles`, el Instagram a `contactos` (solo lo ve quien tenga
 *   una solicitud aceptada contigo) y las carreras marcadas a `en_carrera`.
 * - Solicitudes: `solicitudes` entre dos personas de la misma sala. Responde solo quien la recibe.
 */
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import type { Busca, GenKey } from "./data";
import type { AppState, Niveles, Perfil } from "./store";

const HAY = !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
let sb: SupabaseClient | null = null;
const db = () => (sb ??= createClient());
/** Las cuentas simuladas de desarrollo no tocan Supabase. */
const real = (uid: string | null): uid is string => HAY && !!uid && !uid.startsWith("demo:");

/* ---------- Guardado ---------- */
export type Remoto = { datos: AppState; updated_at: string };

export async function bajar(uid: string): Promise<Remoto | null> {
  if (!real(uid)) return null;
  const { data, error } = await db().from("datos_app").select("datos, updated_at").eq("user_id", uid).maybeSingle();
  if (error) throw error;
  return (data as Remoto | null) ?? null;
}

let timer: ReturnType<typeof setTimeout> | undefined;
let ultimoPerfil = "";
let ultimoContacto = "";
let ultimasCarreras = "";
let cola: Promise<void> = Promise.resolve();
let pendiente: { uid: string; s: AppState } | null = null;

/** Sube el estado poco después del último cambio (agrupa los cambios seguidos). */
export function programar(uid: string, s: AppState) {
  if (!real(uid)) return;
  pendiente = { uid, s };
  ponerEstado({ estado: "subiendo" });
  clearTimeout(timer);
  timer = setTimeout(vaciar, 800);
}

/* Estado de la última subida, para confirmar al guardar */
export type EstadoNube = { estado: "quieto" | "subiendo" | "ok" | "error"; detalle?: string };
let estadoNube: EstadoNube = { estado: "quieto" };
const oyentes = new Set<() => void>();
function ponerEstado(e: EstadoNube) {
  estadoNube = e;
  oyentes.forEach((l) => l());
}
export function useEstadoNube(): EstadoNube {
  return useSyncExternalStore(
    (l) => {
      oyentes.add(l);
      return () => oyentes.delete(l);
    },
    () => estadoNube,
    () => estadoNube,
  );
}

/** Sube ya lo que esté esperando y espera a que termine. */
export function vaciar(): Promise<void> {
  clearTimeout(timer);
  const p = pendiente;
  pendiente = null;
  if (p) {
    ponerEstado({ estado: "subiendo" });
    cola = cola
      .then(() => subir(p.uid, p.s))
      .then(() => ponerEstado({ estado: "ok" }))
      .catch((e: unknown) => {
        const m = e && typeof e === "object" && "message" in e ? String((e as { message: unknown }).message) : String(e);
        console.error("[nube] No se ha podido guardar en Supabase:", e);
        ponerEstado({ estado: "error", detalle: m });
      });
  }
  return cola;
}

/** Al cambiar de cuenta se olvida lo subido por la anterior. */
export function olvidar() {
  clearTimeout(timer);
  pendiente = null;
  ponerEstado({ estado: "quieto" });
  ultimoPerfil = ultimoContacto = ultimasCarreras = "";
}

async function subir(uid: string, s: AppState) {
  const now = new Date().toISOString();
  const { error } = await db().from("datos_app").upsert({ user_id: uid, datos: s, updated_at: now });
  if (error) throw error;

  // Perfil de la sala: siempre antes que las carreras, que dependen de él
  const perfil = {
    user_id: uid,
    alias: s.perfil.alias?.slice(0, 40) || null,
    ciudad: s.perfil.ciudad?.slice(0, 60) || null,
    gen: s.resultado?.dominante ?? null,
    niveles: s.resultado?.niveles ?? null,
    modalidad: s.perfil.modalidad ?? null,
  };
  const kp = JSON.stringify(perfil);
  if (kp !== ultimoPerfil) {
    const r = await db().from("perfiles").upsert({ ...perfil, updated_at: now });
    if (r.error) throw r.error;
    ultimoPerfil = kp;
  }

  const ig = limpiarIg(s.perfil.instagram);
  if (ig !== ultimoContacto) {
    const r = await db().from("contactos").upsert({ user_id: uid, instagram: ig || null, updated_at: now });
    if (r.error) throw r.error;
    ultimoContacto = ig;
  }

  const kc = JSON.stringify(s.estados);
  if (kc !== ultimasCarreras) {
    const filas = Object.entries(s.estados).map(([carrera, estado]) => ({ user_id: uid, carrera, estado, updated_at: now }));
    if (filas.length) {
      const r = await db().from("en_carrera").upsert(filas);
      if (r.error) throw r.error;
    }
    const ids = Object.keys(s.estados);
    let q = db().from("en_carrera").delete().eq("user_id", uid);
    if (ids.length) q = q.not("carrera", "in", `(${ids.map((i) => `"${i}"`).join(",")})`);
    const r = await q;
    if (r.error) throw r.error;
    ultimasCarreras = kc;
  }
}

export const limpiarIg = (ig?: string) => (ig ?? "").trim().replace(/^@+/, "").replace(/\s+/g, "").slice(0, 30);

/* ---------- Sala y solicitudes ---------- */
type PerfilFila = { user_id: string; alias: string | null; ciudad: string | null; gen: GenKey | null; niveles: Niveles | null; modalidad: Perfil["modalidad"] | null };

export type PersonaSala = {
  id: string;
  alias: string;
  ciudad: string | null;
  gen: GenKey;
  niveles: Niveles | null;
  busca: Busca[];
};

const busca = (m: PerfilFila["modalidad"]): Busca[] => (m === "Parejas" ? ["Pareja"] : m === "Relevos" ? ["Relevo"] : []);
const persona = (p: PerfilFila): PersonaSala => ({
  id: p.user_id,
  alias: p.alias || "Atleta Gen Hybrid",
  ciudad: p.ciudad,
  gen: p.gen ?? "viento",
  niveles: p.niveles,
  busca: busca(p.modalidad),
});

async function perfilesDe(ids: string[]) {
  if (!ids.length) return new Map<string, PersonaSala>();
  const { data, error } = await db().from("perfiles").select("user_id, alias, ciudad, gen, niveles, modalidad").in("user_id", ids);
  if (error) throw error;
  return new Map((data as PerfilFila[]).map((p) => [p.user_id, persona(p)]));
}

async function contactosDe(ids: string[]) {
  if (!ids.length) return new Map<string, string>();
  // RLS solo devuelve los Instagram de quien tiene una solicitud aceptada contigo
  const { data, error } = await db().from("contactos").select("user_id, instagram").in("user_id", ids);
  if (error) throw error;
  return new Map((data as { user_id: string; instagram: string | null }[]).filter((c) => c.instagram).map((c) => [c.user_id, c.instagram!]));
}

type SolFila = { id: string; de: string; para: string; carrera: string; estado: "pendiente" | "ok" | "no" };

export type EnSala = PersonaSala & {
  /** Solicitud entre los dos en esta carrera, la mandara quien la mandara */
  solicitud: { id: string; mia: boolean; estado: SolFila["estado"] } | null;
  instagram: string | null;
};

/** Gente que ha marcado esta carrera (sin ti), con la solicitud entre vosotros si la hay. */
export function useSala(uid: string | null, carrera: string, yoDentro: boolean) {
  const [gente, setGente] = useState<EnSala[] | null>(null);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    if (!real(uid)) return setGente([]);
    try {
      const [en, sol] = await Promise.all([
        db().from("en_carrera").select("user_id").eq("carrera", carrera).neq("user_id", uid).order("updated_at", { ascending: false }).limit(200),
        db().from("solicitudes").select("id, de, para, carrera, estado").eq("carrera", carrera),
      ]);
      if (en.error) throw en.error;
      if (sol.error) throw sol.error;
      const ids = (en.data as { user_id: string }[]).map((x) => x.user_id);
      const [perfiles, contactos] = await Promise.all([perfilesDe(ids), contactosDe(ids)]);
      const sols = sol.data as SolFila[];
      setGente(
        ids.flatMap((id) => {
          const p = perfiles.get(id);
          if (!p) return [];
          const s = sols.find((x) => x.de === id || x.para === id);
          return [{ ...p, solicitud: s ? { id: s.id, mia: s.de === uid, estado: s.estado } : null, instagram: contactos.get(id) ?? null }];
        }),
      );
      setError(false);
    } catch {
      setError(true);
      setGente((g) => g ?? []);
    }
  }, [uid, carrera]);

  useEffect(() => {
    // Al marcar o quitar tu carrera se sube en un segundo: volvemos a mirar después
    const t = setTimeout(cargar, yoDentro ? 1500 : 0);
    return () => clearTimeout(t);
  }, [cargar, yoDentro]);

  const solicitar = async (para: string) => {
    if (!real(uid)) return;
    await vaciar(); // tu perfil y tu carrera tienen que estar subidos
    const { error } = await db().from("solicitudes").insert({ de: uid, para, carrera });
    if (error) setError(true);
    await cargar();
  };
  const retirar = async (id: string) => {
    const { error } = await db().from("solicitudes").delete().eq("id", id);
    if (error) setError(true);
    await cargar();
  };
  return { gente, error, solicitar, retirar };
}

export type Recibida = PersonaSala & { solicitud: string; carrera: string; estado: SolFila["estado"]; instagram: string | null };

/** Solicitudes que te han mandado. */
export function useRecibidas(uid: string | null) {
  const [lista, setLista] = useState<Recibida[] | null>(null);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    if (!real(uid)) return setLista([]);
    try {
      const { data, error } = await db().from("solicitudes").select("id, de, para, carrera, estado").eq("para", uid).order("created_at", { ascending: false });
      if (error) throw error;
      const sols = data as SolFila[];
      const ids = [...new Set(sols.map((s) => s.de))];
      const [perfiles, contactos] = await Promise.all([perfilesDe(ids), contactosDe(ids)]);
      setLista(
        sols.flatMap((s) => {
          const p = perfiles.get(s.de);
          return p ? [{ ...p, solicitud: s.id, carrera: s.carrera, estado: s.estado, instagram: contactos.get(s.de) ?? null }] : [];
        }),
      );
      setError(false);
    } catch {
      setError(true);
      setLista((l) => l ?? []);
    }
  }, [uid]);

  useEffect(() => {
    const t = setTimeout(cargar, 0);
    return () => clearTimeout(t);
  }, [cargar]);

  const responder = async (id: string, estado: SolFila["estado"]) => {
    setLista((l) => l?.map((x) => (x.solicitud === id ? { ...x, estado } : x)) ?? l);
    const { error } = await db().from("solicitudes").update({ estado }).eq("id", id);
    if (error) setError(true);
    await cargar();
  };
  return { lista, error, responder };
}
