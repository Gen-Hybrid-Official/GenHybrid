/**
 * Lógica pura de la webapp: scoring del test, recomendación de carreras y cuentas de La Forja.
 * Nada aquí lee la fecha por su cuenta: quien llama pasa `hoy` (solo en el navegador).
 */
import {
  FDAYS, FGOAL, FSTART, FTEMPLE, FUGAS, GEN_ORDER, MONTHS, PRUEBAS, RACES, TEST, TIPO_GEN, ULTIMAS,
  type Carrera, type Formato, type GenKey, type Prueba, type RangoKey, type TipoEntreno,
} from "./data";
import type { Entreno, Niveles, Resultado } from "./store";

/* ---------- Fechas ---------- */
export const hoy = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};
export const parseD = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const dkey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const diasHasta = (s: string, desde: Date) => Math.max(0, Math.round((parseD(s).getTime() - desde.getTime()) / 864e5));
export const corta = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;

/* ---------- Test de Origen (docs/test-origen.md) ---------- */
/** Índice elegido, índices elegidos (varias) o minutos (tiempo). */
export type Respuestas = Record<string, number | number[] | undefined>;

/** Nivel máximo de un gen (los niveles van de 0 a 3). */
export const NIVEL_MAX = 3;
/** Nivel de 0 a 100, como se ve en el cromo. */
export const enCien = (v: number) => Math.round((v / NIVEL_MAX) * 100);
const PENALIZACION = 0.75;

export function puntuar(formato: Formato, a: Respuestas, fecha: string): Resultado {
  const n = (k: string) => (typeof a[k] === "number" ? a[k] : 0);
  const fugas = formato === "siguiente" && Array.isArray(a.fugas) ? a.fugas.map((i) => FUGAS[i]) : [];
  const niveles = { viento: 0, agua: 0, tierra: 0, fuego: 0 };
  GEN_ORDER.forEach((g) => {
    const ids = TEST[formato].flatMap((p) => p.qs).filter((q) => q.tipo === "opciones" && q.gen === g).map((q) => q.id);
    const media = ids.reduce((x, id) => x + n(id), 0) / ids.length;
    niveles[g] = Math.max(0, media - (fugas.includes(g) ? PENALIZACION : 0));
  });
  // Empates, orden Viento > Agua > Tierra > Fuego: dominante, el primero; débil, el último.
  const valores = GEN_ORDER.map((g) => niveles[g]);
  return {
    formato,
    niveles,
    dominante: GEN_ORDER[valores.indexOf(Math.max(...valores))],
    debil: GEN_ORDER[valores.lastIndexOf(Math.min(...valores))],
    ritmo: [2, 3, 4, 4][n("dias")],
    ...(formato === "siguiente" && {
      ultima: ULTIMAS[n("ultima")],
      tiempo: typeof a.tiempo === "number" && a.tiempo > 0 ? a.tiempo : undefined,
    }),
    fecha,
  };
}

/** Estado de un gen: apagado (0–32 %), chispa (33–74 %) o encendido (75–100 %). */
export function estadoGen(v: number): { k: "apagado" | "chispa" | "encendido"; t: string; d: string } {
  const p = enCien(v);
  if (p < 33) return { k: "apagado", t: "Apagado", d: "Por encender" };
  if (p < 75) return { k: "chispa", t: "Chispa", d: "En camino" };
  return { k: "encendido", t: "Encendido", d: "Listo" };
}

/** Los cuatro genes encendidos. Ser Gen H exige además completar La Forja (ver `progreso`). */
export const esGenH = (n: Niveles) => GEN_ORDER.every((g) => estadoGen(n[g]).k === "encendido");

/* ---------- Carrera que encaja ---------- */
export type Recomendacion = { prueba: Prueba; nombre: string; carreras: Carrera[] };

/** Pruebas ordenadas de más a menos encaje. Con `siguiente`, primero la que ya hizo, para batir su marca. */
export function recomendar(r: Resultado): Recomendacion[] {
  const encaje = (p: Prueba) => GEN_ORDER.reduce((x, g) => x + p.pesos[g] * r.niveles[g], 0);
  const media = GEN_ORDER.reduce((x, g) => x + r.niveles[g], 0) / 4;
  const empieza = r.formato === "primera" && media < 1.5;
  const orden = PRUEBAS.filter((p) => (r.formato === "primera" ? p.marca !== "ATHX" && (!empieza || p.entrada) : true)).sort(
    (a, b) => Number(b.marca === r.ultima) - Number(a.marca === r.ultima) || encaje(b) - encaje(a),
  );
  return orden.map((prueba) => ({
    prueba,
    nombre: empieza && prueba.id === "hyrox" ? "HYROX en dobles" : prueba.nombre,
    carreras: RACES.filter((c) => c.marca === prueba.marca).sort((a, b) => a.inicio.localeCompare(b.inicio)),
  }));
}

/** Minutos a «1 h 24 min». */
export const enHoras = (m: number) => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`;
/** Objetivo para la siguiente: su tiempo menos un 5 %. */
export const objetivo = (min: number) => Math.round(min * 0.95);

/* ---------- La Forja ---------- */
export const fdia = (i: number) => {
  const d = parseD(FSTART);
  d.setDate(d.getDate() + i);
  return d;
};

export function forjaAhora(simulado: number | null, hoyD: Date) {
  const raw = Math.round((hoyD.getTime() - parseD(FSTART).getTime()) / 864e5);
  const sim = simulado !== null;
  const idx = sim ? simulado : Math.max(0, Math.min(FDAYS - 1, raw));
  return { idx, previa: !sim && raw < 0, sim, acabado: !sim && raw >= FDAYS };
}

/**
 * Reparto de los 10 retos: más para el gen al que más le falta (método del mayor resto).
 * El dominante tiene siempre al menos uno.
 */
export function repartir(r: Pick<Resultado, "niveles" | "dominante">): Record<GenKey, number> {
  const falta = GEN_ORDER.map((g) => 100 - enCien(r.niveles[g]));
  const suma = falta.reduce((a, b) => a + b, 0);
  if (suma === 0) return { viento: 3, agua: 3, tierra: 2, fuego: 2 };
  const cuota = falta.map((f) => (f / suma) * FGOAL);
  const retos = cuota.map(Math.floor);
  const resto = cuota.map((c, i) => ({ i, d: c - retos[i] })).sort((a, b) => b.d - a.d || a.i - b.i);
  for (let k = 0, quedan = FGOAL - retos.reduce((a, b) => a + b, 0); k < quedan; k++) retos[resto[k].i]++;
  const dom = GEN_ORDER.indexOf(r.dominante);
  if (retos[dom] === 0) {
    retos[retos.indexOf(Math.max(...retos))]--;
    retos[dom] = 1;
  }
  return { viento: retos[0], agua: retos[1], tierra: retos[2], fuego: retos[3] };
}

type Hecho = Pick<Entreno, "dia" | "gen">;
export type Progreso = {
  /** Retos que tocan y retos hechos de cada gen */
  retos: Record<GenKey, number>;
  hechos: Record<GenKey, number>;
  /** Retos hechos en total, de 0 a 10 */
  total: number;
  /** Nivel actual de cada gen: el del test más lo forjado */
  niveles: Niveles;
  genH: boolean;
  /** El test dio los cuatro genes encendidos pero aún no ha completado La Forja: Gen H «por demostrar» */
  papel: boolean;
  forjado: boolean;
  estado: "En forja" | "Templado" | "Forjado";
};

const CERO = { viento: 0, agua: 0, tierra: 0, fuego: 0 };

/**
 * Cómo va La Forja. Cuenta un reto al día, y solo si a ese gen le quedan retos.
 * Cada reto suma a su gen lo que le falta entre sus retos: al hacerlos todos llega al 100 %.
 */
export function progreso(r: Resultado | null, entrenos: Hecho[]): Progreso {
  if (!r) return { retos: { ...CERO }, hechos: { ...CERO }, total: 0, niveles: { ...CERO }, genH: false, papel: false, forjado: false, estado: "En forja" };
  const retos = repartir(r);
  const hechos = { ...CERO };
  const dias = new Set<string>();
  [...entrenos]
    .sort((a, b) => a.dia.localeCompare(b.dia))
    .forEach((e) => {
      if (dias.has(e.dia) || hechos[e.gen] >= retos[e.gen]) return;
      dias.add(e.dia);
      hechos[e.gen]++;
    });
  const niveles = { ...r.niveles };
  GEN_ORDER.forEach((g) => {
    if (retos[g]) niveles[g] += ((NIVEL_MAX - r.niveles[g]) * hechos[g]) / retos[g];
  });
  const total = dias.size;
  return {
    retos, hechos, total, niveles,
    // Gen H se gana en La Forja: aunque el test dé 100 %, hace falta completar los retos
    genH: esGenH(niveles) && total >= FGOAL,
    papel: esGenH(r.niveles) && total < FGOAL,
    forjado: total >= FGOAL,
    estado: total >= FGOAL ? "Forjado" : total >= FTEMPLE ? "Templado" : "En forja",
  };
}

/** Gen de un entreno. El reto del día va al gen con más retos por hacer. */
export function genDeEntreno(tipo: TipoEntreno, p: Progreso): GenKey {
  const quedan = (g: GenKey) => p.retos[g] - p.hechos[g];
  return TIPO_GEN[tipo] ?? [...GEN_ORDER].sort((a, b) => quedan(b) - quedan(a) || p.niveles[a] - p.niveles[b])[0];
}

/** Media de días entrenados de la Gen H a día `idx` (ejemplo). */
export const mediaGenH = (idx: number) => (idx + 1) * 0.45;

export function rango(k: number, idx: number): RangoKey {
  const avg = mediaGenH(idx);
  if (k >= Math.max(2, avg * 1.3)) return "incandescente";
  if (k === 0 || k < avg * 0.6) return "rescoldo";
  return "yunque";
}
