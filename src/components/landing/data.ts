export type Camino = "primera" | "siguiente";
export type GenKey = "viento" | "agua" | "tierra" | "fuego";

export type Gen = {
  k: GenKey;
  nombre: string;
  verbo: string;
  /** Color de marca (bordes, tintes) */
  color: string;
  /** Tono claro para texto sobre negro */
  texto: string;
  img: string;
  /** object-position de la foto */
  pos: string;
  tag: string;
  desc: string;
  chip: string;
  dato: string;
};

export const GENES: Gen[] = [
  { k: "viento", nombre: "Viento", verbo: "Corre", color: "#B8BEC6", texto: "#B8BEC6", img: "/genes/viento.jpg", pos: "50% 45%", tag: "Velocidad y carrera", desc: "Tramos cortos a varios km.", chip: "Gen 01/04", dato: "8 × 1 km" },
  { k: "agua", nombre: "Agua", verbo: "Fluye", color: "#4A90EA", texto: "#6AA6F0", img: "/genes/agua.jpg", pos: "72% 50%", tag: "Cardio en máquina", desc: "Ritmo, técnica y cabeza fría.", chip: "Gen 02/04", dato: "Remo · Ski" },
  { k: "tierra", nombre: "Tierra", verbo: "Sostiene", color: "#D06A3E", texto: "#E07A4E", img: "/genes/tierra.jpg", pos: "50% 40%", tag: "Aguante y resistencia", desc: "Seguir cuando llega la fatiga.", chip: "Gen 03/04", dato: "Carries · Wall balls" },
  { k: "fuego", nombre: "Fuego", verbo: "Arde", color: "#EF4A44", texto: "#F26560", img: "/genes/fuego.jpg", pos: "50% 28%", tag: "Potencia y fuerza", desc: "Empujar, arrastrar y cargar peso.", chip: "Gen 04/04", dato: "Trineo · Cuerda" },
];

export const GEN = Object.fromEntries(GENES.map((g) => [g.k, g])) as Record<GenKey, Gen>;

/** Valores de ejemplo para las barras del cromo (VIE, AGU, TIE, FUE). */
export const STATS: Record<GenKey, number[]> = {
  viento: [86, 44, 58, 39],
  agua: [48, 84, 55, 46],
  tierra: [52, 47, 88, 57],
  fuego: [41, 50, 62, 90],
};

/** Gen del cromo principal de cada camino. */
export const GEN_CAMINO: Record<Camino, GenKey> = { primera: "viento", siguiente: "fuego" };

export const COPY = {
  primera: {
    etiqueta: "primera carrera",
    antes: "Naciste de un elemento.",
    hero: ["Fórjate", "<em>híbrido.</em>"],
    heroTexto:
      "Descubre tu gen dominante y enciende los cuatro en el reto La Forja: 10 pruebas cortas a tu ritmo. Llegarás a tu primera carrera híbrida sabiendo lo que haces.",
    /** Cada elemento va en su propia línea */
    meta: ["Naciste con un elemento. Te forjaste híbrido.", "Y lo llevas en tu cromo para enseñarlo antes de la carrera."],
    problemaTitulo: ["¿Por dónde", "<em>empezar?</em>"],
    /** Cada elemento empieza en una línea nueva */
    problema: [
      "¿Quieres hacer tu primera carrera híbrida y no sabes por dónde empezar? Estaciones, kilómetros y un reloj que no perdona. Pero no todas las carreras piden lo mismo:",
      "unas premian correr, otras la fuerza. Los planes que hay están pensados para quien ya compite. Gen Hybrid te dice qué carrera encaja contigo y cómo llegar a la primera.",
    ],
    pasos: [
      "Descubre tu gen dominante, qué te toca entrenar y qué carrera encaja contigo.",
      "10 retos cortos para encender tus otros genes. A tu ritmo, sin obligarte a entrenar cada día.",
      "Elige tu carrera en España y llega en tu mejor versión, preparado y con gente que va a la misma prueba.",
    ],
  },
  siguiente: {
    etiqueta: "siguiente carrera",
    antes: "Ya sabes cruzar la meta.",
    hero: ["Ahora fórjate", "<em>híbrido.</em>"],
    heroTexto:
      "Descubre tu gen dominante y el que te está costando tiempo en el reto La Forja: 10 sesiones para atacar tu punto débil. Llega a tu siguiente carrera a batir tu marca.",
    meta: ["Te forjaste híbrido. En la línea de salida ya no serás el mismo. Ahora tu marca tiene los días contados."],
    problemaTitulo: ["¿Dónde pierdes", "<em>tiempo?</em>"],
    problema: [
      "Ya has competido y sabes dónde se te escapó el tiempo. Esa estación en la que te vaciaste. Ese tramo en el que te adelantaron. Entrenar más no lo arregla: los planes genéricos no saben dónde pierdes tiempo. Gen Hybrid lo encuentra y te pone a atacarlo.",
    ],
    pasos: [
      "Descubre tu gen dominante, el que te frena y dónde pierdes tiempo.",
      "10 retos para atacar tu punto débil. Sin excusas, hasta que deje de serlo.",
      "Elige tu siguiente carrera y sal a batir tu marca, con gente que va a la misma prueba.",
    ],
  },
} as const;
