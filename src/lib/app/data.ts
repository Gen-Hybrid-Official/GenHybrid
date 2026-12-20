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
export type Marca = "HYROX" | "HYATLON" | "DEKA" | "ATHX";
export type Carrera = {
  id: string;
  marca: Marca;
  ciudad: string;
  nombre: string;
  fechas: string;
  inicio: string;
  /** Recinto, tal como lo publica la web oficial */
  lugar?: string;
  /** Página oficial de la carrera */
  web: string;
  aviso?: string;
  provisional?: boolean;
  /** Cuántos de la Gen H van (ejemplo) */
  van: number;
};

/**
 * Calendario en España hasta abril de 2027, sacado de las webs oficiales (revisado el 19 dic 2026):
 * HYROX hyrox.com/find-my-race · DEKA es.spartan.com · ATHX athxgames.com · HYATLON hyatlon.org (sin fechas publicadas hasta abril).
 */
export const RACES: Carrera[] = [
  { id: "hyrox-bilbao", marca: "HYROX", ciudad: "Bilbao", nombre: "HYROX Bilbao", fechas: "5–7 feb 2027", inicio: "2027-02-05", lugar: "Bilbao Exhibition Centre", web: "https://hyrox.com/find-my-race/", aviso: "Suele agotarse: revisa disponibilidad", van: 18 },
  { id: "athx-valencia", marca: "ATHX", ciudad: "Valencia", nombre: "ATHX Valencia", fechas: "20 feb 2027", inicio: "2027-02-20", lugar: "Feria Valencia", web: "https://athxgames.com/events/01krwy548m3x7bt4j8bvvmr8j8", van: 6 },
  { id: "deka-torremolinos", marca: "DEKA", ciudad: "Torremolinos", nombre: "DEKA Torremolinos", fechas: "27–28 feb 2027", inicio: "2027-02-27", web: "https://es.spartan.com/es/races/deka-torremolinos", van: 14 },
  { id: "deka-toledo", marca: "DEKA", ciudad: "Toledo", nombre: "DEKA Toledo", fechas: "6–7 mar 2027", inicio: "2027-03-06", web: "https://es.spartan.com/es/races/deka-toledo-2027", van: 9 },
  { id: "hyrox-madrid", marca: "HYROX", ciudad: "Madrid", nombre: "HYROX Madrid", fechas: "17–21 mar 2027", inicio: "2027-03-17", lugar: "IFEMA Madrid", web: "https://hyrox.com/find-my-race/", aviso: "Suele agotarse: revisa disponibilidad", van: 31 },
  { id: "deka-barcelona", marca: "DEKA", ciudad: "Barcelona", nombre: "DEKA Barcelona", fechas: "20–21 mar 2027", inicio: "2027-03-20", web: "https://es.spartan.com/es/races/deka-barcelona-primavera", van: 21 },
  { id: "deka-valencia", marca: "DEKA", ciudad: "Valencia", nombre: "DEKA Valencia", fechas: "3–4 abr 2027", inicio: "2027-04-03", lugar: "Tinglado nº 2, La Marina de Valencia", web: "https://es.spartan.com/es/races/deka-valencia-2027", van: 11 },
  { id: "hyrox-malaga", marca: "HYROX", ciudad: "Málaga", nombre: "HYROX Málaga", fechas: "15–18 abr 2027", inicio: "2027-04-15", lugar: "FYCMA", web: "https://hyrox.com/find-my-race/", aviso: "Suele agotarse: revisa disponibilidad", van: 12 },
  { id: "deka-ibiza", marca: "DEKA", ciudad: "Ibiza", nombre: "DEKA Ibiza", fechas: "17–18 abr 2027", inicio: "2027-04-17", lugar: "Camp Municipal d'Esports de Sant Agustí", web: "https://es.spartan.com/es/races/deka-ibiza-2027", van: 5 },
];
export const MARCAS: Marca[] = ["HYROX", "HYATLON", "DEKA", "ATHX"];

/* ---------- Test de Origen (docs/test-origen.md) ---------- */
export type Formato = "primera" | "siguiente";
export type Marcas = Marca | "Otra";

type Base = { id: string; q: string };
/** `gen`: la respuesta puntúa en ese gen (primera opción = 0, última = 3). */
export type PreguntaOpciones = Base & { tipo: "opciones"; gen?: GenKey; o: readonly string[] };
export type PreguntaVarias = Base & { tipo: "varias"; max: number; o: readonly string[] };
export type PreguntaTiempo = Base & { tipo: "tiempo" };
export type Pregunta = PreguntaOpciones | PreguntaVarias | PreguntaTiempo;
/** Una pantalla del test: la segunda pregunta aparece debajo al responder la primera. Las de un gen llevan su símbolo y color. */
export type Pantalla = { id: string; gen?: GenKey; qs: readonly Pregunta[] };

const DIAS: Pregunta = { id: "dias", tipo: "opciones", q: "¿Cuántos días entrenas a la semana?", o: ["1–2", "3", "4–5", "6 o más"] };
const op = (id: string, gen: GenKey, q: string, o: string[]): Pregunta => ({ id, tipo: "opciones", gen, q, o });

export const ULTIMAS: readonly Marcas[] = ["HYROX", "DEKA", "HYATLON", "ATHX", "Otra"];
/** Gen de cada opción de «¿Dónde se te escapó el tiempo?», en el mismo orden. */
export const FUGAS: readonly GenKey[] = ["viento", "agua", "tierra", "fuego"];

export const TEST: Record<Formato, readonly Pantalla[]> = {
  primera: [
    { id: "dias", qs: [DIAS] },
    {
      id: "viento",
      gen: "viento",
      qs: [
        op("viento1", "viento", "¿Cuántos km corres en un entrenamiento?", ["Menos de 2 km", "2–5 km", "5–10 km", "Más de 10 km"]),
        op("viento2", "viento", "¿Y a qué ritmo?", ["Ni idea", "Más de 7:00 min/km", "5:00–7:00 min/km", "Menos de 5:00 min/km"]),
      ],
    },
    {
      id: "agua",
      gen: "agua",
      qs: [
        op("agua1", "agua", "¿Usas el remo, el SkiErg o la airbike?", ["Nunca", "Una vez por semana", "En casi todos mis entrenos", "Siempre"]),
        op("agua2", "agua", "¿Cuánto aguantas en una de esas máquinas a ritmo constante?", ["Menos de 2 min", "5 min", "10 min", "Más de 10 min"]),
      ],
    },
    {
      id: "tierra",
      gen: "tierra",
      qs: [
        op("tierra1", "tierra", "¿Cuántas wall balls seguidas aguantas?", ["Menos de 10", "10–25", "25–50", "Más de 50"]),
        op("tierra2", "tierra", "¿Con cuánto peso entrenas las zancadas?", ["Sin peso", "5 kg", "10 kg", "20 kg"]),
      ],
    },
    {
      id: "fuego",
      gen: "fuego",
      qs: [
        op("fuego1", "fuego", "¿Has entrenado los trineos?", ["Nunca", "Lo he probado", "A menudo", "Siempre"]),
        op("fuego2", "fuego", "¿Con qué peso sueles entrenar?", ["Sin peso", "Hasta 50 kg", "Entre 50 y 75 kg", "Más de 75 kg"]),
      ],
    },
  ],
  siguiente: [
    { id: "ultima", qs: [{ id: "ultima", tipo: "opciones", q: "¿Cuál fue tu última carrera?", o: ULTIMAS }, { id: "tiempo", tipo: "tiempo", q: "¿Qué tiempo hiciste?" }] },
    { id: "fugas", qs: [{ id: "fugas", tipo: "varias", max: 2, q: "¿Dónde se te escapó el tiempo?", o: ["Corriendo", "En los ergómetros", "En wall balls y zancadas", "En los trineos"] }] },
    {
      id: "viento",
      gen: "viento",
      qs: [
        op("viento1", "viento", "¿Cuántos km corres en un entrenamiento?", ["Menos de 5 km", "5–10 km", "10–20 km", "Más de 20 km"]),
        op("viento2", "viento", "¿Y a qué ritmo?", ["Más de 6:00 min/km", "6:00–5:00 min/km", "5:00–4:00 min/km", "Menos de 4:00 min/km"]),
      ],
    },
    {
      id: "agua",
      gen: "agua",
      qs: [
        op("agua1", "agua", "¿Cuál es tu ritmo en el SkiErg? (por 500 m)", ["Más de 2:25", "2:25–2:00", "2:00–1:50", "Menos de 1:50"]),
        op("agua2", "agua", "¿Y el de remo? (por 500 m)", ["Más de 2:25", "2:25–2:00", "2:00–1:45", "Menos de 1:45"]),
      ],
    },
    {
      id: "tierra",
      gen: "tierra",
      qs: [
        op("tierra1", "tierra", "¿Cuántas wall balls seguidas aguantas?", ["Menos de 25", "25–50", "50–75", "Las 100 unbroken"]),
        op("tierra2", "tierra", "¿Con cuánto peso entrenas las zancadas?", ["10 kg", "20 kg", "30 kg", "Más de 30 kg"]),
      ],
    },
    {
      id: "fuego",
      gen: "fuego",
      qs: [
        op("fuego1", "fuego", "¿En el Sled Push?", ["Casi muero", "Paré dos veces cada recta", "Paré una vez por recta", "No paré nunca"]),
        op("fuego2", "fuego", "¿Y en el Sled Pull?", ["Me adelantó medio mundo", "Me adelantaron algunos", "Mantuve mi posición", "Adelanté yo"]),
      ],
    },
    { id: "dias", qs: [DIAS] },
  ],
};

/* ---------- Carrera que encaja: cuánto pesa cada gen ---------- */
export type Prueba = { id: string; nombre: string; marca: Marca; pesos: Record<GenKey, number>; /** Buena para empezar */ entrada?: boolean };
export const PRUEBAS: readonly Prueba[] = [
  { id: "hyrox", nombre: "HYROX", marca: "HYROX", pesos: { viento: 0.4, agua: 0.15, tierra: 0.3, fuego: 0.15 }, entrada: true },
  { id: "hyatlon-h6", nombre: "HYATLON H6", marca: "HYATLON", pesos: { viento: 0.4, agua: 0.2, tierra: 0.3, fuego: 0.1 }, entrada: true },
  { id: "hyatlon-h8", nombre: "HYATLON H8", marca: "HYATLON", pesos: { viento: 0.4, agua: 0.15, tierra: 0.3, fuego: 0.15 } },
  { id: "deka-fit", nombre: "DEKA FIT", marca: "DEKA", pesos: { viento: 0.2, agua: 0.3, tierra: 0.4, fuego: 0.1 } },
  { id: "deka-mile", nombre: "DEKA MILE", marca: "DEKA", pesos: { viento: 0.1, agua: 0.35, tierra: 0.45, fuego: 0.1 }, entrada: true },
  { id: "deka-strong", nombre: "DEKA STRONG", marca: "DEKA", pesos: { viento: 0, agua: 0.35, tierra: 0.5, fuego: 0.15 } },
  { id: "athx", nombre: "ATHX", marca: "ATHX", pesos: { viento: 0.15, agua: 0.3, tierra: 0.55, fuego: 0 } },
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
    desc: "Sigues cuando llega la fatiga. Wall balls, burpees y zancadas no te asustan.",
    enciende: "Tu reto es sumar velocidad sin perder ese aguante.",
  },
  fuego: {
    rol: "Fuerza",
    desc: "Los trineos son tu terreno. Donde otros frenan, tú empujas.",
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
/**
 * Datos de ejemplo (sala y solicitudes). Solo salen con NEXT_PUBLIC_DEMO=1, para enseñar la app en una demo.
 * En el lanzamiento no se ve nadie inventado: la sala y las solicitudes reales llegarán con Supabase.
 */
export const DEMO = process.env.NEXT_PUBLIC_DEMO === "1";

const RECIBIDAS_EJEMPLO = [
  { id: "r1", alias: "Dani R.", gen: "fuego" as GenKey, carrera: "DEKA Toledo", busca: "Relevo" },
  { id: "r2", alias: "Marta G.", gen: "tierra" as GenKey, carrera: "DEKA Valencia", busca: "Pareja" },
];
export const RECIBIDAS = DEMO ? RECIBIDAS_EJEMPLO : [];

/* ---------- Próximamente (contadores de ejemplo) ---------- */
export const FEATS = [
  { id: "parche", t: "Tu cromo en un parche", d: "Tu cromo bordado en un parche para la mochila o la bolsa del gym. Tu gen, para llevarlo encima.", n: 42 },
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
  "2026-12-21": ["Enciende la forja", "Tu primer reto, el que sea. Hoy empieza todo."],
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

export const LTYPES = ["Carrera", "Ergómetros", "Resistencia", "Trineos", "Reto del día"] as const;
export type TipoEntreno = (typeof LTYPES)[number];
/** Gen de cada tipo de entreno; null = el gen al que más le falta. */
export const TIPO_GEN: Record<TipoEntreno, GenKey | null> = {
  Carrera: "viento",
  Ergómetros: "agua",
  Resistencia: "tierra",
  Trineos: "fuego",
  "Reto del día": null,
};
/** Qué entra en cada gen. */
export const GEN_EJERCICIOS: Record<GenKey, string> = {
  viento: "Correr",
  agua: "SkiErg, remo o airbike",
  tierra: "Wall balls, zancadas, burpees, farmer carry o sentadillas",
  fuego: "Trineo: empujar o arrastrar",
};
export const LDUR = ["20 min", "30 min", "45 min", "60+ min"] as const;
export const LFEEL = ["Suave", "Bien", "Duro"] as const;
