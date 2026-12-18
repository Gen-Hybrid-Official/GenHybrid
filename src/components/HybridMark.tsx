/**
 * Isologo de Gen Hybrid: un cuboctaedro, el sólido a medio camino entre el cubo (Tierra)
 * y el octaedro (Viento), con caras triangulares como Fuego, Agua y Viento y cuadradas como Tierra.
 * Mismo dibujo que los sólidos de las insignias: caras translúcidas y aristas en lima.
 * Va entre «GEN» y «Hybrid».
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

export function HybridMark({ size = 24, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      className={`hybrid-mark ${className}`}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      style={{ color: "#C8F03C", overflow: "visible" }}
    >
      <g strokeLinejoin="round" strokeLinecap="round">
        {FRONT.map(([pts, o]) => (
          <polygon key={pts} points={pts} fill="currentColor" opacity={o} />
        ))}
        {FRONT.map(([pts]) => (
          <polygon key={`e${pts}`} points={pts} stroke="currentColor" strokeWidth="7" />
        ))}
      </g>
    </svg>
  );
}
