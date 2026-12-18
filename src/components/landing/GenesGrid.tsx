"use client";

import { useState, type CSSProperties } from "react";
import { GenIcon } from "./Badge";
import { Cromo } from "./Cromo";
import { GENES, type GenKey } from "./data";

/** Las cuatro cartas de genes. Por defecto se ven todas; al tocar un gen se resalta y se apagan los demás.
 *  Tocar el gen ya elegido lo quita y vuelven a verse todos. */
export function GenesGrid() {
  const [hot, setHot] = useState<GenKey | null>(null);
  return (
    <>
      <div className="seg genes-seg" role="group" aria-label="Resaltar gen">
        {GENES.map((g) => (
          <button
            key={g.k}
            type="button"
            className={hot === g.k ? "on" : ""}
            aria-pressed={hot === g.k}
            style={{ "--k": g.texto } as CSSProperties}
            onClick={() => setHot((h) => (h === g.k ? null : g.k))}
          >
            <GenIcon k={g.k} />
            {g.nombre}
          </button>
        ))}
      </div>
      <div className={`genes-grid${hot ? " focus" : ""}`}>
        {GENES.map((g) => (
          <div key={g.k} className={`gene rise${hot === g.k ? " hot" : ""}`} style={{ "--gt": g.texto } as CSSProperties}>
            <Cromo gen={g} sizes="(min-width: 900px) 25vw, 50vw" />
            <span className="mono">
              {g.nombre} · {g.tag}
            </span>
            <h3>{g.verbo}.</h3>
            <p>
              {g.tag}. {g.desc}
            </p>
          </div>
        ))}
      </div>
    </>
  );
}
