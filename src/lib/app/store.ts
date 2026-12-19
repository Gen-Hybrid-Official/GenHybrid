"use client";

/**
 * Estado de la webapp (fase 1): vive en el navegador (localStorage).
 *
 * Todo pasa por la interfaz `Repo` (cargar/guardar) y por las acciones de `acciones`.
 * Cada cuenta tiene sus datos; sin cuenta no se guarda nada.
 * En la fase 2 se cambia `localRepo` por uno de Supabase (perfiles, resultados_test, entrenos,
 * estado_carrera, solicitudes, votos) sin tocar las pantallas.
 */
import { useSyncExternalStore } from "react";
import type { Formato, Freno, GenKey, Marcas, TipoEntreno } from "./data";

export type Niveles = Record<GenKey, number>;

export type Resultado = {
  formato: Formato;
  /** Puntos de cada gen en el test, de 0 a 3 */
  niveles: Niveles;
  dominante: GenKey;
  debil: GenKey;
  /** Retos por semana que le sugerimos según los días que entrena */
  ritmo: number;
  /** Solo en «siguiente»: última carrera y su tiempo en minutos */
  ultima?: Marcas;
  tiempo?: number;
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
  /** Pantalla de la bienvenida por la que va; null = no está a medias */
  intro: number | null;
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
  intro: null,
  diaSimulado: null,
};

/* ---------- Repositorio (cambiar por Supabase en la fase 2) ---------- */
export interface Repo {
  load(cuenta: string): AppState;
  save(cuenta: string, s: AppState): void;
}

/** Clave de antes de que hubiera cuentas: la primera cuenta que entra en este navegador hereda esos datos. */
const KEY_VIEJA = "genhybrid-app-v1";
const key = (cuenta: string) => `${KEY_VIEJA}:${cuenta}`;

export const localRepo: Repo = {
  load(cuenta) {
    try {
      let raw = localStorage.getItem(key(cuenta));
      if (!raw) {
        raw = localStorage.getItem(KEY_VIEJA);
        if (raw) {
          localStorage.setItem(key(cuenta), raw);
          localStorage.removeItem(KEY_VIEJA);
        }
      }
      const s: AppState = raw ? { ...INITIAL, ...(JSON.parse(raw) as Partial<AppState>) } : INITIAL;
      // Resultados del test anterior al del 19 dic 2026: no valen para repartir La Forja
      return s.resultado && !s.resultado.formato ? { ...s, resultado: null } : s;
    } catch {
      return INITIAL;
    }
  },
  save(cuenta, s) {
    try {
      localStorage.setItem(key(cuenta), JSON.stringify(s));
    } catch {
      // Sin espacio (la foto puede ser grande): seguimos en memoria.
    }
  },
};

/* ---------- Almacén en memoria + suscripción ---------- */
const repo: Repo = localRepo;
let cuenta: string | null = null;
let state: AppState = INITIAL;
const listeners = new Set<() => void>();

const current = () => state;

/** La llama auth.ts al entrar, salir o cambiar de cuenta. */
export function cambiarCuenta(id: string | null) {
  if (id === cuenta) return;
  cuenta = id;
  state = id ? repo.load(id) : INITIAL;
  listeners.forEach((l) => l());
}

function set(fn: (s: AppState) => AppState) {
  if (!cuenta) return;
  state = fn(state);
  repo.save(cuenta, state);
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  // Otras pestañas
  const onStorage = (e: StorageEvent) => {
    if (cuenta && e.key === key(cuenta)) {
      state = repo.load(cuenta);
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
    set((s) => ({ ...s, resultado: r }));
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
  ponerIntro(paso: number | null) {
    set((s) => ({ ...s, intro: paso }));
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
