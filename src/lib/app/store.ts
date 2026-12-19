"use client";

/**
 * Estado de la webapp (fase 1): vive en el navegador (localStorage).
 *
 * Todo pasa por la interfaz `Repo` (cargar/guardar) y por las acciones de `acciones`.
 * En la fase 2 se cambia `localRepo` por uno de Supabase (perfiles, resultados_test, entrenos,
 * estado_carrera, solicitudes, votos) sin tocar las pantallas.
 */
import { useSyncExternalStore } from "react";
import type { Freno, GenKey, TipoEntreno } from "./data";

export type Niveles = Record<GenKey, number>;

export type Resultado = {
  /** Nivel de cada gen de 0 a 3 */
  niveles: Niveles;
  dominante: GenKey;
  nivel: "principiante" | "medio";
  ciudad: string;
  /** 0 ajustado · 1 medio · 2 sin problema */
  presupuesto: number;
  intencion: number;
  fecha: string;
};

export type Perfil = {
  alias?: string;
  ciudad?: string;
  instagram?: string;
  modalidad?: "Individual" | "Parejas" | "Relevos";
  /** Foto reducida en data URL */
  foto?: string;
};

export type EstadoCarrera = "voy" | "gustaria" | "dudas";

export type Entreno = {
  id: string;
  /** Día del reto, AAAA-MM-DD */
  dia: string;
  tipo: TipoEntreno;
  gen: GenKey;
  duracion: string;
  sensacion: string;
  foto?: boolean;
};

export type AppState = {
  v: 1;
  resultado: Resultado | null;
  perfil: Perfil;
  estados: Record<string, EstadoCarrera>;
  frenos: Record<string, Freno>;
  /** Solicitudes enviadas: `${carrera}:${persona}` */
  solicitudes: Record<string, true>;
  /** Solicitudes recibidas: id → aceptada o rechazada */
  recibidas: Record<string, "ok" | "no">;
  votos: Record<string, true>;
  entrenos: Entreno[];
  /** Ha entrado en el reto La Forja (aunque aún no tenga entrenos) */
  enForja: boolean;
  /** Solo demo: ver La Forja como si fuera el día N */
  diaSimulado: number | null;
};

export const INITIAL: AppState = {
  v: 1,
  resultado: null,
  perfil: {},
  estados: {},
  frenos: {},
  solicitudes: {},
  recibidas: {},
  votos: {},
  entrenos: [],
  enForja: false,
  diaSimulado: null,
};

/* ---------- Repositorio (cambiar por Supabase en la fase 2) ---------- */
export interface Repo {
  load(): AppState;
  save(s: AppState): void;
}

const KEY = "genhybrid-app-v1";

export const localRepo: Repo = {
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? { ...INITIAL, ...(JSON.parse(raw) as Partial<AppState>) } : INITIAL;
    } catch {
      return INITIAL;
    }
  },
  save(s) {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      // Sin espacio (la foto puede ser grande): seguimos en memoria.
    }
  },
};

/* ---------- Almacén en memoria + suscripción ---------- */
const repo: Repo = localRepo;
let state: AppState | null = null;
const listeners = new Set<() => void>();

function current(): AppState {
  if (state === null) state = repo.load();
  return state;
}

function set(fn: (s: AppState) => AppState) {
  state = fn(current());
  repo.save(state);
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  // Otras pestañas
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      state = repo.load();
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** Estado de la app. En el servidor (y al hidratar) devuelve el estado inicial. */
export function useApp(): AppState {
  return useSyncExternalStore(subscribe, current, () => INITIAL);
}

const noop = () => () => {};
/** true solo en el navegador, después de hidratar. Las pantallas esperan a esto para leer fechas y localStorage. */
export function useReady(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}

let seq = 0;
const nuevoId = () => `${Date.now().toString(36)}-${(seq++).toString(36)}`;

/* ---------- Acciones ---------- */
export const acciones = {
  guardarResultado(r: Resultado) {
    set((s) => ({ ...s, resultado: r, perfil: { ...s.perfil, ciudad: s.perfil.ciudad || r.ciudad } }));
  },
  borrarResultado() {
    set((s) => ({ ...s, resultado: null }));
  },
  guardarPerfil(p: Partial<Perfil>) {
    set((s) => ({ ...s, perfil: { ...s.perfil, ...p } }));
  },
  /** Pulsar el mismo estado lo quita. */
  marcarCarrera(id: string, e: EstadoCarrera) {
    set((s) => {
      const estados = { ...s.estados };
      if (estados[id] === e) delete estados[id];
      else estados[id] = e;
      return { ...s, estados };
    });
  },
  marcarFreno(id: string, f: Freno) {
    set((s) => ({ ...s, frenos: { ...s.frenos, [id]: f } }));
  },
  solicitar(carrera: string, persona: string) {
    set((s) => ({ ...s, solicitudes: { ...s.solicitudes, [`${carrera}:${persona}`]: true } }));
  },
  responder(id: string, r: "ok" | "no") {
    set((s) => ({ ...s, recibidas: { ...s.recibidas, [id]: r } }));
  },
  votar(id: string) {
    set((s) => {
      const votos = { ...s.votos };
      if (votos[id]) delete votos[id];
      else votos[id] = true;
      return { ...s, votos };
    });
  },
  entrarForja() {
    set((s) => ({ ...s, enForja: true }));
  },
  registrarEntreno(e: Omit<Entreno, "id">) {
    set((s) => ({ ...s, enForja: true, entrenos: [...s.entrenos, { ...e, id: nuevoId() }] }));
  },
  borrarEntrenos() {
    set((s) => ({ ...s, entrenos: [] }));
  },
  simularDia(d: number | null) {
    set((s) => ({ ...s, diaSimulado: d }));
  },
};
