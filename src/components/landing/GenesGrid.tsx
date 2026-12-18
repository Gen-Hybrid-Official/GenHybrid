"use client";

import { useState, type CSSProperties } from "react";
import { GenIcon } from "./Badge";
import { Cromo } from "./Cromo";
import { GENES, type GenKey } from "./data";

/** Las cuatro cartas de genes con un selector en píldora para resaltar una. */
export function GenesGrid() {
  const [hot, setHot] = useState<GenKey | null>(null);
  return (
    <>
      <div className="seg" role="group" aria-label="Resaltar gen">
        <button type="button" className={hot === null ? "on" : ""} aria-pressed={hot === null} onClick={() => setHot(null)}>
          Todos
        </button>
        {GENES.map((g) => (
          <button
            key={g.k}
            type="button"
            className={hot === g.k ? "on" : ""}
            aria-pressed={hot === g.k}
            style={{ "--k": g.texto } as CSSProperties}
            onClick={() => setHot(g.k)}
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
