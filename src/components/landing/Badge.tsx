import type { CSSProperties } from "react";
import type { GenKey } from "./data";

/**
 * Símbolos de los elementos como sólidos platónicos:
 * Fuego = tetraedro, Agua = icosaedro, Viento = octaedro, Tierra = cubo.
 * Caras (f) en un viewBox 0 0 100 100 y aristas traseras (b) en discontinua.
 */
const SOLIDS: Record<GenKey, { f: string[]; b?: string }> = {
  viento: { f: ["50,4 10,50 40,60", "50,4 40,60 90,50", "10,50 40,60 50,96", "40,60 90,50 50,96"], b: "M10 50 L60 42 L90 50 M50 4 L60 42 L50 96" },
  agua: {
    f: [
      "10,27 50,4 50,26", "50,4 90,27 50,26", "50,26 90,27 72,64", "90,27 90,73 72,64", "72,64 90,73 50,96",
      "28,64 72,64 50,96", "10,73 28,64 50,96", "10,27 10,73 28,64", "10,27 50,26 28,64", "50,26 72,64 28,64",
    ],
  },
  tierra: { f: ["50,4 90,27 50,50 10,27", "10,27 50,50 50,96 10,73", "90,27 90,73 50,96 50,50"], b: "M10 73 L50 77 L90 73 M50 77 L50 96" },
  fuego: { f: ["50,6 12,62 50,94", "50,6 50,94 88,62"], b: "M12 62 L88 62" },
};

const OPACITY = [0.42, 0.22, 0.1, 0.3, 0.16];

function Solid({ k }: { k: GenKey }) {
  const s = SOLIDS[k];
  return (
    <>
      {s.f.map((pt, i) => (
        <polygon key={`f${i}`} className="fc" points={pt} style={{ opacity: OPACITY[i % OPACITY.length] }} />
      ))}
      {s.b && <path className="bk" d={s.b} />}
      {s.f.map((pt, i) => (
        <polygon key={`e${i}`} className="eg" points={pt} />
      ))}
    </>
  );
}

/** Icono pequeño (solo el sólido), para miniaturas y botones. */
export function GenIcon({ k, className = "" }: { k: GenKey; className?: string }) {
  return (
    <svg className={`ico ${className}`} viewBox="0 0 100 100" aria-hidden="true">
      <Solid k={k} />
    </svg>
  );
}

/** Insignia: sólido dentro de un sello con anillo giratorio y brillo del color del gen. */
export function Badge({ k, color, label }: { k: GenKey; color?: string; label?: string }) {
  return (
    <svg
      className="badge"
      viewBox="0 0 100 100"
      style={color ? ({ "--bc": color } as CSSProperties) : undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <circle className="core" cx="50" cy="50" r="38" />
      <circle className="r1" cx="50" cy="50" r="47" />
      <circle className="r2" cx="50" cy="50" r="42" />
      <path className="tick" d="M50 0v6M50 94v6M0 50h6M94 50h6" />
      <g className="solid">
        <g transform="translate(50 50) scale(.58) translate(-50 -50)">
          <Solid k={k} />
        </g>
      </g>
    </svg>
  );
}
