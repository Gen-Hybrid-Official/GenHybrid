"use client";

import { Ready } from "@/components/app/AppShell";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { GenIcon } from "@/components/landing/Badge";
import { GEN } from "@/components/landing/data";
import { Icon } from "@/components/app/Icon";
import { genStyle } from "@/components/app/ui";
import { QS } from "@/lib/app/data";
import { dkey, hoy, puntuar, type Respuestas } from "@/lib/app/logic";
import { acciones } from "@/lib/app/store";

/** Test de Origen: una pregunta por pantalla. Pide cuenta. */
function Origen() {
  const router = useRouter();
  const [i, setI] = useState(0);
  const [a, setA] = useState<Respuestas>({});
  const timer = useRef<number | null>(null);
  const q = QS[i];
  const sel = a[q.id];
  const ultima = i === QS.length - 1;

  const terminar = (resp: Respuestas) => {
    acciones.guardarResultado(puntuar(resp, dkey(hoy())));
    router.push("/app/origen/resultado");
    // Next conserva el estado al navegar: se limpia para que «Repetir el test» empiece de cero
    setI(0);
    setA({});
  };
  const avanzar = (resp: Respuestas) => {
    if (ultima) terminar(resp);
    else setI((x) => x + 1);
  };

  const elegir = (j: number) => {
    if (q.multi) {
      const prev = Array.isArray(sel) ? sel : [];
      // «Nada de esto, aún» excluye al resto
      const nada = q.o.length - 1;
      let next = prev.includes(j) ? prev.filter((x) => x !== j) : [...prev, j];
      next = j === nada ? (prev.includes(j) ? [] : [nada]) : next.filter((x) => x !== nada);
      setA({ ...a, [q.id]: next });
      return;
    }
    const resp = { ...a, [q.id]: j };
    setA(resp);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => avanzar(resp), 220);
  };

  const pressed = (j: number) => (Array.isArray(sel) ? sel.includes(j) : sel === j);
  const multiVacio = q.multi && !(Array.isArray(sel) && sel.length);

  return (
    <div className="a-quiz">
      <div className="a-prog" aria-hidden="true">
        {QS.map((x, k) => (
          <i key={x.id} className={k <= i ? "on" : ""} />
        ))}
      </div>
      <p className="mono dim" aria-live="polite">
        Origen · Pregunta {i + 1} de {QS.length}
        {q.multi ? " · Puedes elegir varias" : ""}
      </p>
      <div className="a-q" key={q.id}>
        {q.gen && (
          <p className="mono gen" style={genStyle(q.gen)}>
            <GenIcon k={q.gen} /> Gen {GEN[q.gen].nombre}
          </p>
        )}
        <h1 className="a-h2">{q.q}</h1>
        <div role="group" aria-label={q.q}>
          {q.o.map((o, j) => (
            <button key={o} type="button" className="a-opt" aria-pressed={pressed(j)} onClick={() => elegir(j)}>
              {o}
              <span className="ck">
                <Icon n="check" size={16} />
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="a-quiz-foot">
        <div className="a-row" style={{ marginTop: 0 }}>
          {i > 0 && (
            <button type="button" className="a-btn ghost" onClick={() => setI(i - 1)}>
              <Icon n="atras" size={18} /> Atrás
            </button>
          )}
          {(q.multi || sel !== undefined) && (
            <button type="button" className="a-btn" disabled={multiVacio} onClick={() => avanzar(a)}>
              {ultima ? "Ver mi gen" : "Siguiente"} <Icon n="flecha" size={18} />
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
