/**
 * Lógica pura de la webapp: scoring del test, recomendación de carreras y cuentas de La Forja.
 * Nada aquí lee la fecha por su cuenta: quien llama pasa `hoy` (solo en el navegador).
 */
import {
  FDAYS, FGOAL, FSTART, FTEMPLE, GEN_ORDER, MONTHS, NEAR, QS, RACES, TIPO_GEN,
  type Carrera, type GenKey, type RangoKey, type TipoEntreno,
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

/* ---------- Test de Origen ---------- */
export type Respuestas = Partial<Record<(typeof QS)[number]["id"], number | number[]>>;

export function puntuar(a: Respuestas, fecha: string): Resultado {
  const n = (k: keyof Respuestas) => (typeof a[k] === "number" ? (a[k] as number) : 0);
  const niveles: Niveles = {
    viento: n("run"),
    agua: n("erg"),
    tierra: n("mus"),
    fuego: (n("sled") + n("wb")) / 2,
  };
  // Gana el gen más alto; si hay empate, el primero en el orden Viento, Agua, Tierra, Fuego.
  const max = Math.max(...GEN_ORDER.map((g) => niveles[g]));
  const dominante = GEN_ORDER.find((g) => niveles[g] === max) ?? "viento";
  const media = GEN_ORDER.reduce((x, g) => x + niveles[g], 0) / 4;
  return {
    niveles,
    dominante,
    nivel: media < 1.5 ? "principiante" : "medio",
    ciudad: QS[8].o[n("city")],
    presupuesto: n("budget"),
    intencion: n("intent"),
    fecha,
  };
}

/** Nivel de un gen: apagado, chispa o encendido. */
export function estadoGen(v: number): { k: "apagado" | "chispa" | "encendido"; t: string; d: string } {
  if (v < 1) return { k: "apagado", t: "Apagado", d: "Por encender" };
  if (v < 2.25) return { k: "chispa", t: "Chispa", d: "En camino" };
  return { k: "encendido", t: "Encendido", d: "Listo" };
}

/** Gen más bajo según el test y lo que ya has encendido en La Forja. */
export function genMasBajo(niveles: Niveles | null, conteo: Record<GenKey, number>): GenKey {
  const base = niveles ?? { viento: 0, agua: 0, tierra: 0, fuego: 0 };
  return [...GEN_ORDER].sort((a, b) => conteo[a] - conteo[b] || base[a] - base[b])[0];
}

export function genDeEntreno(tipo: TipoEntreno, niveles: Niveles | null, conteo: Record<GenKey, number>): GenKey {
  return TIPO_GEN[tipo] ?? genMasBajo(niveles, conteo);
}

/* ---------- Recomendación de carreras ---------- */
function encaje(r: Carrera, res: Resultado) {
  const near = NEAR[res.ciudad] ?? [];
  if (r.ciudad === res.ciudad) return 3;
  if (near.includes(r.ciudad)) return res.presupuesto >= 1 ? 2 : 1;
  return res.presupuesto === 2 ? 1 : 0;
}

export function recomendar(res: Resultado): Carrera[] {
  const plan: [string, number][] =
    res.nivel === "principiante" ? [["DEKA", 2], ["HYATLON", 1], ["HYROX", 1]] : [["HYROX", 2], ["DEKA", 1], ["HYATLON", 1]];
  return plan.flatMap(([m, n]) =>
    RACES.filter((r) => r.marca === m)
      .sort((x, y) => encaje(y, res) - encaje(x, res) || x.inicio.localeCompare(y.inicio))
      .slice(0, n),
  );
}

export function porQue(r: Carrera, res: Resultado): { t: string; aviso?: boolean }[] {
  const t: { t: string; aviso?: boolean }[] = [];
  const near = NEAR[res.ciudad] ?? [];
  if (r.ciudad === res.ciudad) t.push({ t: "En tu ciudad" });
  else if (near.includes(r.ciudad)) t.push({ t: "Cerca de ti" });
  if (res.nivel === "principiante" && r.marca !== "HYROX") t.push({ t: "Buena para empezar" });
  if (r.aviso) t.push({ t: "Suele agotarse", aviso: true });
  if (r.provisional) t.push({ t: "Fecha provisional", aviso: true });
  return t;
}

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

/** Días distintos con entreno: es lo que cuenta para el reto (un entreno al día). */
export const diasForjados = (e: Entreno[]) => new Set(e.map((x) => x.dia)).size;

export const estadoForja = (k: number) => (k >= FGOAL ? "Forjado" : k >= FTEMPLE ? "Templado" : "En forja");

export function conteoGenes(e: Entreno[]): Record<GenKey, number> {
  const c = { viento: 0, agua: 0, tierra: 0, fuego: 0 };
  e.forEach((x) => c[x.gen]++);
  return c;
}

/** Media de días entrenados de la Gen H a día `idx` (ejemplo). */
export const mediaGenH = (idx: number) => (idx + 1) * 0.45;

export function rango(k: number, idx: number): RangoKey {
  const avg = mediaGenH(idx);
  if (k >= Math.max(2, avg * 1.3)) return "incandescente";
  if (k === 0 || k < avg * 0.6) return "rescoldo";
  return "yunque";
}
