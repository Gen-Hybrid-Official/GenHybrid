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
import * as nube from "./nube";
import { FSTART, type Formato, type Freno, type GenKey, type Marcas, type TipoEntreno } from "./data";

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
  /** Fecha real en que se registró, AAAA-MM-DD (los de antes del 21 dic eran pruebas y se descartan) */
  creado?: string;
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
  /** Acaba de salir su gen y no tiene foto: se la pedimos antes de enseñar el cromo */
  pedirFoto?: boolean;
  /** Último cambio (ISO). Al entrar, gana la copia más reciente: la del navegador o la de Supabase. */
  actualizado?: string;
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

/** Pantalla de la bienvenida (La Forja) por la que se sigue tras hacer el test. */
export const INTRO_TRAS_TEST = 2;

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
      return limpiar(raw ? { ...INITIAL, ...(JSON.parse(raw) as Partial<AppState>) } : INITIAL);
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

function limpiar(s0: AppState): AppState {
  // La Forja empieza el 21 dic: los entrenos apuntados antes (en la vista previa) no cuentan
  const s = { ...s0, entrenos: (s0.entrenos ?? []).filter((e) => !!e.creado && e.creado >= FSTART) };
  // Resultados del test anterior al del 19 dic 2026: no valen para repartir La Forja
  return s.resultado && !s.resultado.formato ? { ...s, resultado: null } : s;
}

/** Al borrar la cuenta: quita también la copia de este navegador. */
export function olvidarCuenta(id: string) {
  try {
    localStorage.removeItem(key(id));
  } catch {
    // Nada que borrar
  }
}

/** Fecha de hoy en el móvil, AAAA-MM-DD */
function fechaLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/* ---------- Almacén en memoria + suscripción ---------- */
const repo: Repo = localRepo;
let cuenta: string | null = null;
let state: AppState = INITIAL;
const listeners = new Set<() => void>();

const current = () => state;

/* ---------- Test hecho sin cuenta ----------
 * Se guarda solo en esta pestaña hasta que la persona se registra. Si el proyecto pide confirmar el correo,
 * el enlace se abre en otra pestaña: entonces pasa a localStorage con ese correo (`reservar`) y solo lo recoge esa cuenta.
 */
const KEY_PEND = "genhybrid-test-pendiente";
type Reserva = { email?: string; r: Resultado };
let pendiente: Resultado | null | undefined;

function leerReserva(s: Storage): Reserva | null {
  try {
    const x = JSON.parse(s.getItem(KEY_PEND) ?? "null") as Reserva | null;
    return x?.r?.formato ? x : null;
  } catch {
    return null;
  }
}
const leerPendiente = () => (pendiente === undefined ? (pendiente = leerReserva(sessionStorage)?.r ?? null) : pendiente);

/** Resultado de un test hecho sin cuenta, a la espera de registro. */
export function usePendiente(): Resultado | null {
  return useSyncExternalStore(subscribe, leerPendiente, () => null);
}

/** Test hecho sin cuenta (para guardarlo también en los datos de la cuenta al registrarse). */
export const testPendiente = (): Resultado | null => leerPendiente();

/** Al pedir confirmación por correo: guarda el test para la cuenta de ese correo. */
export function reservar(email: string) {
  const r = leerPendiente();
  if (r) localStorage.setItem(KEY_PEND, JSON.stringify({ email, r } satisfies Reserva));
}

/** La llama auth.ts al entrar, salir o cambiar de cuenta. Al entrar, recoge el test hecho sin cuenta. */
export function cambiarCuenta(id: string | null, email = "", testDelRegistro?: unknown) {
  if (id === cuenta) return;
  cuenta = id;
  sincronizando = false;
  nube.olvidar();
  state = id ? repo.load(id) : INITIAL;
  if (id) {
    const reserva = leerReserva(localStorage);
    const mia = reserva?.email === email ? reserva : null;
    // Activada desde otro navegador: no hay reserva aquí, pero el test llega en los datos de la cuenta
    const delRegistro = !mia && !state.resultado && (testDelRegistro as Resultado | undefined)?.formato ? (testDelRegistro as Resultado) : null;
    const recienActivada = !!mia || !!delRegistro;
    const r = leerPendiente() ?? mia?.r ?? delRegistro;
    if (r) {
      // Cuenta recién confirmada: la bienvenida sigue después de ver el cromo
      state = { ...state, resultado: r, intro: recienActivada && !state.resultado ? INTRO_TRAS_TEST : state.intro, pedirFoto: !state.perfil.foto };
      repo.save(id, state);
    }
    pendiente = null;
    sessionStorage.removeItem(KEY_PEND);
    if (mia) localStorage.removeItem(KEY_PEND);
    sincronizar(id, !!r);
  }
  listeners.forEach((l) => l());
}

/**
 * Junta dos copias de la misma cuenta (la del navegador y la de Supabase): manda la más reciente,
 * pero lo que solo tiene la otra no se pierde (un test hecho en el ordenador no lo borra un móvil vacío).
 */
function fusionar(nueva: AppState, vieja: AppState): AppState {
  const definido = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "")) as Partial<T>;
  const ids = new Set(nueva.entrenos.map((e) => e.id));
  return {
    ...vieja,
    ...nueva,
    resultado: nueva.resultado ?? vieja.resultado,
    perfil: { ...vieja.perfil, ...definido(nueva.perfil) },
    estados: { ...vieja.estados, ...nueva.estados },
    frenos: { ...vieja.frenos, ...nueva.frenos },
    solicitudes: { ...vieja.solicitudes, ...nueva.solicitudes },
    recibidas: { ...vieja.recibidas, ...nueva.recibidas },
    votos: { ...vieja.votos, ...nueva.votos },
    entrenos: [...nueva.entrenos, ...vieja.entrenos.filter((e) => !ids.has(e.id))],
    enForja: nueva.enForja || vieja.enForja,
    // Si la copia nueva aún no tenía test, la bienvenida y la foto siguen como en la que sí lo tenía
    ...(!nueva.resultado && vieja.resultado ? { intro: vieja.intro, pedirFoto: vieja.pedirFoto } : {}),
  };
}

/** Mientras se trae la copia de Supabase al entrar, no se sube nada (no pisar lo guardado con una copia a medias). */
let sincronizando = false;

/** Al entrar: junta la copia del navegador con la de Supabase y sube el resultado si cambia algo. */
async function sincronizar(id: string, testNuevo: boolean) {
  sincronizando = true;
  try {
    const remoto = await nube.bajar(id);
    if (cuenta !== id) return;
    const local = state;
    if (remoto) {
      const r = limpiar({ ...INITIAL, ...remoto.datos });
      const localGana = testNuevo || (local.actualizado ?? "") > remoto.updated_at;
      state = localGana ? fusionar(local, r) : fusionar(r, local);
      if (testNuevo) state = { ...state, resultado: local.resultado, intro: local.intro, pedirFoto: local.pedirFoto };
      repo.save(id, state);
      listeners.forEach((l) => l());
      if (JSON.stringify(state) !== JSON.stringify(r)) nube.programar(id, state);
    } else if (local.resultado || local.entrenos.length || Object.keys(local.estados).length || local.perfil.alias) {
      nube.programar(id, state);
    }
  } catch {
    // Sin red o sin tablas: seguimos con la copia del navegador y se sube en el próximo cambio.
  } finally {
    if (cuenta === id) sincronizando = false;
  }
}

function set(fn: (s: AppState) => AppState) {
  if (!cuenta) return;
  state = { ...fn(state), actualizado: new Date().toISOString() };
  repo.save(cuenta, state);
  if (!sincronizando) nube.programar(cuenta, state);
  listeners.forEach((l) => l());
}

/** Id de la cuenta que ha entrado (para la sala y las solicitudes). */
export function useCuenta(): string | null {
  return useSyncExternalStore(subscribe, () => cuenta, () => null);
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
  /** Sin cuenta queda pendiente de registro. */
  guardarResultado(r: Resultado) {
    if (!cuenta) {
      pendiente = r;
      try {
        sessionStorage.setItem(KEY_PEND, JSON.stringify({ r } satisfies Reserva));
      } catch {
        // Sin almacenamiento: seguimos en memoria.
      }
      listeners.forEach((l) => l());
      return;
    }
    set((s) => ({ ...s, resultado: r, pedirFoto: !s.perfil.foto }));
  },
  /** Decide seguir sin foto (o ya la ha puesto): enseñamos el cromo. */
  fotoPedida() {
    set((s) => ({ ...s, pedirFoto: false }));
  },
  borrarResultado() {
    set((s) => ({ ...s, resultado: null }));
  },
  guardarPerfil(p: Partial<Perfil>) {
    set((s) => ({ ...s, perfil: { ...s.perfil, ...p }, pedirFoto: p.foto ? false : s.pedirFoto }));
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
  /** Deshacer: la solicitud vuelve a quedar pendiente (y si estaba aceptada, el contacto se cierra) */
  deshacerRespuesta(id: string) {
    set((s) => {
      const recibidas = { ...s.recibidas };
      delete recibidas[id];
      return { ...s, recibidas };
    });
  },
  /** Retirar una solicitud que has enviado */
  retirar(carrera: string, persona: string) {
    set((s) => {
      const solicitudes = { ...s.solicitudes };
      delete solicitudes[`${carrera}:${persona}`];
      return { ...s, solicitudes };
    });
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
    set((s) => ({ ...s, enForja: true, entrenos: [...s.entrenos, { ...e, id: nuevoId(), creado: fechaLocal() }] }));
  },
  borrarEntrenos() {
    set((s) => ({ ...s, entrenos: [] }));
  },
  simularDia(d: number | null) {
    set((s) => ({ ...s, diaSimulado: d }));
  },
};
