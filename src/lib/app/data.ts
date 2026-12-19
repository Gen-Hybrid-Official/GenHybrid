/**
 * Datos de la webapp (fase 1). Salen del prototipo de Sergio, traducidos al sistema de genes.
 * Todo lo marcado como «ejemplo» es inventado para la demo: personas, contadores y solicitudes.
 */
import type { GenKey } from "@/components/landing/data";

export type { GenKey };
export const GEN_ORDER: GenKey[] = ["viento", "agua", "tierra", "fuego"];

export const MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

/* ---------- Carreras ---------- */
export type Marca = "HYROX" | "DEKA" | "HYATLON";
export type Carrera = {
  id: string;
  marca: Marca;
  ciudad: string;
  nombre: string;
  fechas: string;
  inicio: string;
  aviso?: string;
  provisional?: boolean;
  /** Cuántos de la Gen H van (ejemplo) */
  van: number;
};

export const RACES: Carrera[] = [
  { id: "hyrox-bilbao", marca: "HYROX", ciudad: "Bilbao", nombre: "HYROX Bilbao", fechas: "6–7 feb 2027", inicio: "2027-02-06", aviso: "Suele agotarse: revisa disponibilidad", van: 18 },
  { id: "hyatlon-sevilla", marca: "HYATLON", ciudad: "Sevilla", nombre: "HYATLON Sevilla", fechas: "14–15 feb 2027", inicio: "2027-02-14", provisional: true, van: 7 },
  { id: "deka-torremolinos", marca: "DEKA", ciudad: "Torremolinos", nombre: "DEKA Torremolinos", fechas: "27–28 feb 2027", inicio: "2027-02-27", van: 14 },
  { id: "deka-toledo", marca: "DEKA", ciudad: "Toledo", nombre: "DEKA Toledo", fechas: "6–7 mar 2027", inicio: "2027-03-06", van: 9 },
  { id: "deka-barcelona", marca: "DEKA", ciudad: "Barcelona", nombre: "DEKA Barcelona", fechas: "20–21 mar 2027", inicio: "2027-03-20", van: 21 },
  { id: "hyrox-madrid", marca: "HYROX", ciudad: "Madrid", nombre: "HYROX Madrid", fechas: "17–21 mar 2027", inicio: "2027-03-17", aviso: "Suele agotarse: revisa disponibilidad", van: 31 },
  { id: "hyrox-malaga", marca: "HYROX", ciudad: "Málaga", nombre: "HYROX Málaga", fechas: "14–18 abr 2027", inicio: "2027-04-14", aviso: "Suele agotarse: revisa disponibilidad", van: 12 },
];
export const MARCAS: Marca[] = ["HYROX", "DEKA", "HYATLON"];

export const NEAR: Record<string, string[]> = {
  Madrid: ["Toledo"],
  Toledo: ["Madrid"],
  Sevilla: ["Málaga", "Torremolinos"],
  Málaga: ["Torremolinos", "Sevilla"],
  Torremolinos: ["Málaga", "Sevilla"],
  Barcelona: [],
  Bilbao: [],
  Valencia: [],
  Otra: [],
};

/* ---------- Test de Origen ---------- */
export type Pregunta = {
  id: "intent" | "run" | "sled" | "wb" | "erg" | "mus" | "days" | "gear" | "city" | "budget";
  /** Gen que mide la pregunta */
  gen?: GenKey;
  q: string;
  o: string[];
  multi?: boolean;
};

export const QS: Pregunta[] = [
  { id: "intent", q: "¿Qué te trae por aquí?", o: ["Solo quiero entrenar", "Me da curiosidad competir", "Ya tengo una carrera en mente", "Quiero vivirlo desde dentro (voluntariado)"] },
  { id: "run", gen: "viento", q: "¿Cuánto corres sin parar?", o: ["Menos de 2 km", "2–5 km", "5–10 km", "Más de 10 km"] },
  { id: "sled", gen: "fuego", q: "¿Empujar o arrastrar peso, como un trineo?", o: ["Nunca lo he hecho", "Lo he probado", "Lo hago a menudo", "Es lo mío"] },
  { id: "wb", gen: "fuego", q: "¿Cuántas wall balls seguidas aguantas?", o: ["Menos de 10", "10–25", "25–50", "Más de 50"] },
  { id: "erg", gen: "agua", q: "¿Qué tal con el remo o el SkiErg?", o: ["Nunca los he usado", "Alguna vez", "1 km sin parar", "2 km y con ganas de más"] },
  { id: "mus", gen: "tierra", q: "¿Cuánto aguantas un circuito de burpees y zancadas?", o: ["2 minutos y pido auxilio", "Unos 5 minutos", "Unos 10 minutos", "20 minutos o más"] },
  { id: "days", q: "¿Cuántos días entrenas a la semana?", o: ["1–2", "3", "4–5", "6 o más"] },
  { id: "gear", multi: true, q: "¿Qué tienes ya?", o: ["Reloj deportivo", "Cuenta de Strava", "Entreno en un box", "Entreno en un gimnasio", "Nada de esto, aún"] },
  { id: "city", q: "¿Desde dónde sales?", o: ["Madrid", "Barcelona", "Bilbao", "Sevilla", "Málaga", "Valencia", "Toledo", "Otra"] },
  { id: "budget", q: "¿Qué presupuesto tienes para tu carrera, viaje incluido?", o: ["Ajustado: cerca de casa", "Medio: un viaje corto", "Sin problema: donde haga falta"] },
];

/** Qué dice el resultado de cada gen dominante. */
export const GEN_RESULT: Record<GenKey, { rol: string; desc: string; enciende: string }> = {
  viento: {
    rol: "Rápido en carrera",
    desc: "Ligero y constante: los kilómetros entre estaciones son tu ventaja.",
    enciende: "Tu reto es que el trineo y las cargas no te frenen.",
  },
  agua: {
    rol: "Motor inagotable",
    desc: "Remo y SkiErg no te paran. Ritmo, técnica y cabeza fría.",
    enciende: "Tu reto es llevar ese motor a la carrera y a las cargas.",
  },
  tierra: {
    rol: "Aguante",
    desc: "Sigues cuando llega la fatiga. Burpees y zancadas no te asustan.",
    enciende: "Tu reto es sumar velocidad sin perder ese aguante.",
  },
  fuego: {
    rol: "Fuerza",
    desc: "Trineos, cargas y wall balls son tu terreno. Donde otros frenan, tú empujas.",
    enciende: "Tu reto es que los kilómetros no te apaguen.",
  },
};

/** Foto de stock de ejemplo para el cromo del perfil mientras no subes la tuya (Unsplash, ver public/genes/CREDITOS.md). */
export const FOTO_EJEMPLO = { src: "/genes/tierra.jpg", pos: "50% 28%" };

/* ---------- Sala ---------- */
export type Busca = "Pareja" | "Relevo" | "Compañía de viaje" | "Alojamiento";
export const SEEKS: Busca[] = ["Pareja", "Relevo", "Compañía de viaje", "Alojamiento"];
export type Persona = { id: string; alias: string; ciudad: string; gen: GenKey; busca: Busca[] };

/** Personas de ejemplo para la sala. */
export const PEOPLE: Persona[] = [
  { id: "p1", alias: "Lucía M.", ciudad: "Sevilla", gen: "viento", busca: ["Pareja"] },
  { id: "p2", alias: "Dani R.", ciudad: "Madrid", gen: "fuego", busca: ["Relevo", "Compañía de viaje"] },
  { id: "p3", alias: "Marta G.", ciudad: "Toledo", gen: "tierra", busca: ["Pareja", "Alojamiento"] },
  { id: "p4", alias: "Iker A.", ciudad: "Bilbao", gen: "agua", busca: ["Relevo"] },
  { id: "p5", alias: "Nerea P.", ciudad: "Barcelona", gen: "tierra", busca: ["Compañía de viaje"] },
  { id: "p6", alias: "Javi S.", ciudad: "Málaga", gen: "viento", busca: ["Pareja", "Compañía de viaje"] },
  { id: "p7", alias: "Carla V.", ciudad: "Valencia", gen: "fuego", busca: ["Alojamiento", "Compañía de viaje"] },
  { id: "p8", alias: "Rubén T.", ciudad: "Madrid", gen: "agua", busca: ["Pareja"] },
  { id: "p9", alias: "Sara L.", ciudad: "Sevilla", gen: "tierra", busca: ["Relevo", "Alojamiento"] },
];

export const FRENOS = ["Precio", "Fechas", "Compañía", "Preparación"] as const;
export type Freno = (typeof FRENOS)[number];

/** Solicitudes recibidas de ejemplo. */
export const RECIBIDAS = [
  { id: "r1", alias: "Dani R.", gen: "fuego" as GenKey, carrera: "DEKA Toledo", busca: "Relevo" },
  { id: "r2", alias: "Marta G.", gen: "tierra" as GenKey, carrera: "HYATLON Sevilla", busca: "Pareja" },
];

/* ---------- Próximamente (contadores de ejemplo) ---------- */
export const FEATS = [
  { id: "ligas", t: "Ligas por ciudad", d: "Tu ciudad contra las demás en La Forja. Cada entreno suma para tu gente.", n: 42 },
  { id: "pasaporte", t: "Pasaporte de carreras", d: "Un cromo sellado por cada carrera que hagas o en la que ayudes como voluntario.", n: 57 },
  { id: "strava", t: "Plan con IA y Strava", d: "Conecta tu reloj y Strava, y prepara tu carrera con un plan que se adapta a ti.", n: 68, beta: true },
  { id: "avisos", t: "Avisos de inscripción", d: "Te avisamos cuando abre la inscripción, antes de que suba el precio y cuando alguien se apunta a tu carrera.", n: 35 },
];

/* ---------- La Forja: del 21 dic al 6 ene ---------- */
export const FSTART = "2026-12-21";
export const FDAYS = 17;
export const FGOAL = 10;
export const FTEMPLE = 5;
/** Gente en la Gen H (ejemplo), para el contador colectivo. */
export const GENH_N = 113;

export const SPECIAL: Record<string, [string, string]> = {
  "2026-12-21": ["Enciende la forja", "Tu primer entreno del reto, el que sea. Hoy empieza todo."],
  "2026-12-24": ["Gánate la cena", "20 burpees antes de ducharte para la cena de Nochebuena."],
  "2026-12-25": ["Quema el turrón", "100 sentadillas nada más levantarte. Repartidas como quieras, pero antes del café."],
  "2026-12-28": ["Esto no es una inocentada", "30 minutos de lo que más te cueste. Sí, eso."],
  "2026-12-31": ["Doce campanadas", "12 burpees, uno por campanada, antes de las uvas."],
  "2027-01-01": ["Año nuevo, mismo fuego", "30 minutos caminando para despejar la cabeza."],
  "2027-01-05": ["Noche de Reyes", "50 zancadas mientras esperas a Sus Majestades."],
  "2027-01-06": ["Roscón run", "20 minutos corriendo antes del roscón. Último día: termina de forjarte."],
};

export type RangoKey = "incandescente" | "yunque" | "rescoldo";
export const RANKS: Record<RangoKey, { n: string; d: string }> = {
  incandescente: { n: "Incandescente", d: "Vas por delante de la Gen H. Que no se te enfríe." },
  yunque: { n: "En el yunque", d: "Ni el primero ni el último. Un par de golpes más y te pones al rojo." },
  rescoldo: { n: "Rescoldo", d: "Queda brasa. Sopla un poco y vuelve a prender." },
};

export const LTYPES = ["Carrera", "Ergómetro", "Caminata", "WOD largo", "Fuerza", "Reto del día", "Otro"] as const;
export type TipoEntreno = (typeof LTYPES)[number];
/** Qué gen enciende cada tipo de entreno; null = el gen más bajo. */
export const TIPO_GEN: Record<TipoEntreno, GenKey | null> = {
  Carrera: "viento",
  Ergómetro: "agua",
  Caminata: "tierra",
  "WOD largo": "tierra",
  Fuerza: "fuego",
  "Reto del día": null,
  Otro: null,
};
export const LDUR = ["20 min", "30 min", "45 min", "60+ min"] as const;
/** Cuánto sube un gen (escala 0–3) según la duración del entreno. */
export const PUNTOS: Record<string, number> = { "20 min": 0.2, "30 min": 0.3, "45 min": 0.4, "60+ min": 0.5 };
export const LFEEL = ["Suave", "Bien", "Duro"] as const;
