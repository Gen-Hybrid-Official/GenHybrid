"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { HybridMark } from "@/components/HybridMark";
import { Badge } from "@/components/landing/Badge";
import { GENES, type GenKey } from "@/components/landing/data";
import { genStyle } from "@/components/app/ui";

const QUE: Record<GenKey, string> = { viento: "tu carrera", agua: "tus ergómetros", tierra: "tu resistencia", fuego: "tus trineos" };
const PASO = 750;
const FINAL = 800;

/** Entre el test y el resultado: las cuatro insignias giran, se encienden por turno y se funden en el isotipo. */
export function Analizando({ onFin }: { onFin: () => void }) {
  // 0–3: gen que se enciende; 4: se juntan
  const [n, setN] = useState(0);
  const fin = useEffectEvent(onFin);

  useEffect(() => {
    const paso = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? PASO / 2 : PASO;
    const ts = GENES.map((_, i) => window.setTimeout(() => setN(i + 1), paso * (i + 1)));
    ts.push(window.setTimeout(() => fin(), paso * GENES.length + FINAL));
    return () => ts.forEach((t) => window.clearTimeout(t));
  }, []);

  const g = GENES[Math.min(n, GENES.length - 1)];
  return (
    <section className={`a-analiza ${n >= GENES.length ? "junta" : ""}`} style={genStyle(g.k)} aria-labelledby="h-analiza">
      <div className="a-orbita" aria-hidden="true">
        <div className="giro">
          {GENES.map((x, i) => (
            <span key={x.k} className={i <= n ? "on" : ""} style={genStyle(x.k)}>
              <span className="recto">
                <Badge k={x.k} color={x.texto} />
              </span>
            </span>
          ))}
        </div>
        <HybridMark size={72} />
      </div>
      <div role="status">
        <h1 id="h-analiza" className="a-h2">
          Analizando <em>tus genes</em>
        </h1>
        <p className="mono" key={n}>
          {n < GENES.length ? (
            <>
              <b>{g.nombre}</b> · {QUE[g.k]}
            </>
          ) : (
            "Ya sabemos de dónde vienes"
          )}
        </p>
      </div>
    </section>
  );
}
