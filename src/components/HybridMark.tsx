/**
 * Isologo de Gen Hybrid, con la misma construcción que las insignias de los genes
 * (núcleo, anillo, anillo discontinuo, marcas y un sólido con caras translúcidas).
 *
 * El sólido es un cuboctaedro: el punto medio entre el cubo (Tierra) y el octaedro (Viento),
 * con caras triangulares como Fuego, Agua y Viento y caras cuadradas como Tierra.
 * El anillo exterior se reparte en los cuatro colores de los elementos.
 *
 * compact: para tamaños pequeños (cabecera, favicon) quita los detalles finos y engorda los trazos.
 */
const FRONT: [string, number][] = [
  ["6,50 28,87.9 50,72 28,34.1", 0.27],
  ["28,34.1 72,34.1 72,12.1 28,12.1", 0.53],
  ["50,72 72,87.9 94,50 72,34.1", 0.27],
  ["72,34.1 94,50 72,12.1", 0.39],
  ["28,34.1 50,72 72,34.1", 0.46],
  ["28,12.1 6,50 28,34.1", 0.39],
  ["28,87.9 72,87.9 50,72", 0.1],
];
// aristas ocultas (discontinuas), como en las insignias
const BACK = "M50 28L72 12.1M50 28L28 12.1M50 28L28 65.9M50 28L72 65.9M28 65.9H72M28 65.9L6 50M28 65.9L28 87.9M72 65.9L94 50M72 65.9L72 87.9";

const RING = ["#B8BEC6", "#4A90EA", "#D06A3E", "#EF4A44"]; // Viento, Agua, Tierra, Fuego
const LIME = "#C8F03C";

export function HybridMark({ size = 32, compact = false, className = "" }: { size?: number; compact?: boolean; className?: string }) {
  const r = 47;
  const C = 2 * Math.PI * r;
  const q = C / 4;
  const gap = compact ? 9 : 4;
  return (
    <svg
      className={`hybrid-mark ${className}`}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      style={{ color: LIME, overflow: "visible" }}
    >
      <circle cx="50" cy="50" r="38" fill="currentColor" opacity={compact ? 0.14 : 0.12} />
      {RING.map((c, i) => (
        <circle
          key={c}
          cx="50"
          cy="50"
          r={r}
          stroke={c}
          strokeWidth={compact ? 5 : 1.6}
          strokeLinecap="round"
          strokeDasharray={`${q - gap} ${C - q + gap}`}
          strokeDashoffset={-(i * q) + C / 8 - gap / 2}
          transform="rotate(-90 50 50)"
        />
      ))}
      {!compact && (
        <>
          <circle cx="50" cy="50" r="42" stroke="currentColor" strokeWidth="1" strokeDasharray="1.5 4.5" opacity="0.7" />
          <path d="M50 0v6M50 94v6M0 50h6M94 50h6" stroke="currentColor" strokeWidth="1.5" />
        </>
      )}
      <g transform={`translate(50 50) scale(${compact ? 0.66 : 0.6}) translate(-50 -50)`} strokeLinejoin="round" strokeLinecap="round">
        {!compact && <path d={BACK} stroke="currentColor" strokeWidth="2.6" strokeDasharray="5 5" opacity="0.3" />}
        {FRONT.map(([pts, o]) => (
          <polygon key={pts} points={pts} fill="currentColor" opacity={o} />
        ))}
        {FRONT.map(([pts]) => (
          <polygon key={`e${pts}`} points={pts} stroke="currentColor" strokeWidth={compact ? 7 : 4.4} />
        ))}
      </g>
    </svg>
  );
}
