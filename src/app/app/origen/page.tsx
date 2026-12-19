"use client";

import { Ready } from "@/components/app/AppShell";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { GenIcon } from "@/components/landing/Badge";
import { GEN } from "@/components/landing/data";
import { Icon } from "@/components/app/Icon";
import { genStyle } from "@/components/app/ui";
import { TEST, type Formato } from "@/lib/app/data";
import { dkey, hoy, puntuar, type Respuestas } from "@/lib/app/logic";
import { acciones } from "@/lib/app/store";

const FORMATOS: [Formato, string, string][] = [
  ["primera", "Mi primera carrera", "Todavía no he competido"],
  ["siguiente", "Mi siguiente carrera", "Ya he competido"],
];

/** Test de Origen: eliges formato y va una pregunta por pantalla. Preguntas en docs/test-origen.md. */
function Origen() {
  const router = useRouter();
  const [formato, setFormato] = useState<Formato | null>(null);
  const [i, setI] = useState(0);
  const [a, setA] = useState<Respuestas>({});
  const timer = useRef<number | null>(null);

  const empezar = (f: Formato | null) => {
    if (timer.current) window.clearTimeout(timer.current);
    setFormato(f);
    setI(0);
    setA({});
  };

  if (!formato)
    return (
      <div className="a-quiz">
        <p className="mono dim">Origen · 2 minutos</p>
        <div className="a-q">
          <h1 className="a-h2">¿Qué carrera preparas?</h1>
          <div role="group" aria-label="¿Qué carrera preparas?">
            {FORMATOS.map(([f, t, d]) => (
              <button key={f} type="button" className="a-opt" onClick={() => empezar(f)}>
                <span>
                  <b>{t}</b>
                  <span className="det">{d}</span>
                </span>
                <Icon n="flecha" size={18} />
              </button>
            ))}
          </div>
        </div>
        <div className="a-quiz-foot">
          <p className="a-note">Orientación para elegir carrera, no una evaluación médica.</p>
        </div>
      </div>
    );

  const qs = TEST[formato];
  const q = qs[i];
  const sel = a[q.id];
  const ultima = i === qs.length - 1;

  const avanzar = (resp: Respuestas) => {
    if (timer.current) window.clearTimeout(timer.current);
    if (!ultima) {
      setI(i + 1);
      return;
    }
    acciones.guardarResultado(puntuar(formato, resp, dkey(hoy())));
    router.push("/app/origen/resultado");
    // Next conserva el estado al navegar: se limpia para que «Repetir el test» empiece de cero
    empezar(null);
  };

  const elegir = (j: number) => {
    if (q.tipo === "varias") {
      const prev = Array.isArray(sel) ? sel : [];
      if (prev.includes(j)) setA({ ...a, [q.id]: prev.filter((x) => x !== j) });
      else if (prev.length < q.max) setA({ ...a, [q.id]: [...prev, j] });
      return;
    }
    const resp = { ...a, [q.id]: j };
    setA(resp);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => avanzar(resp), 220);
  };

  const pressed = (j: number) => (Array.isArray(sel) ? sel.includes(j) : sel === j);
  const lleno = q.tipo === "varias" && Array.isArray(sel) && sel.length >= q.max;
  const libre = q.tipo !== "opciones"; // se puede seguir sin responder
  const minutos = typeof sel === "number" ? sel : 0;
  const ponerTiempo = (h: number, m: number) => setA({ ...a, [q.id]: Math.min(9, h) * 60 + Math.min(59, m) || undefined });
  const gen = q.tipo === "opciones" ? q.gen : undefined;

  return (
    <div className="a-quiz">
      <div className="a-prog" style={{ gridTemplateColumns: `repeat(${qs.length}, 1fr)` }} aria-hidden="true">
        {qs.map((x, k) => (
          <i key={x.id} className={k <= i ? "on" : ""} />
        ))}
      </div>
      <p className="mono dim" aria-live="polite">
        Origen · Pregunta {i + 1} de {qs.length}
        {q.tipo === "varias" ? ` · Elige hasta ${q.max}` : q.tipo === "tiempo" ? " · Opcional" : ""}
      </p>
      <div className="a-q" key={q.id}>
        {gen && (
          <p className="mono gen" style={genStyle(gen)}>
            <GenIcon k={gen} /> Gen {GEN[gen].nombre}
          </p>
        )}
        <h1 className="a-h2">{q.q}</h1>
        {q.tipo === "tiempo" ? (
          <div className="a-tiempo" role="group" aria-label={q.q}>
            {(
              [
                ["Horas", Math.floor(minutos / 60), (v: number) => ponerTiempo(v, minutos % 60), 9],
                ["Minutos", minutos % 60, (v: number) => ponerTiempo(Math.floor(minutos / 60), v), 59],
              ] as const
            ).map(([t, v, poner, max]) => (
              <label key={t} className="a-field">
                <span>{t}</span>
                <input
                  className="a-input mono" type="number" inputMode="numeric" min={0} max={max} placeholder="0"
                  value={minutos ? v : ""} onChange={(e) => poner(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
                />
              </label>
            ))}
          </div>
        ) : (
          <div role="group" aria-label={q.q}>
            {q.o.map((o, j) => (
              <button key={o} type="button" className="a-opt" aria-pressed={pressed(j)} disabled={lleno && !pressed(j)} onClick={() => elegir(j)}>
                {o}
                <span className="ck">
                  <Icon n="check" size={16} />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="a-quiz-foot">
        <div className="a-row" style={{ marginTop: 0 }}>
          <button type="button" className="a-btn ghost" onClick={() => (i > 0 ? setI(i - 1) : empezar(null))}>
            <Icon n="atras" size={18} /> Atrás
          </button>
          {(libre || sel !== undefined) && (
            <button type="button" className="a-btn" onClick={() => avanzar(a)}>
              {ultima ? "Ver mi gen" : libre && !(Array.isArray(sel) ? sel.length : sel) ? "Saltar" : "Siguiente"} <Icon n="flecha" size={18} />
            </button>
          )}
        </div>
        <p className="a-note">Orientación para elegir carrera, no una evaluación médica.</p>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Ready cuenta="origen">
      <Origen />
    </Ready>
  );
}
