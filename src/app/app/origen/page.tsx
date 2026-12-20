"use client";

import { Ready } from "@/components/app/AppShell";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/landing/Badge";
import { GEN } from "@/components/landing/data";
import { Icon } from "@/components/app/Icon";
import { genStyle } from "@/components/app/ui";
import { TEST, type Formato, type Pregunta } from "@/lib/app/data";
import { dkey, hoy, puntuar, type Respuestas } from "@/lib/app/logic";
import { acciones } from "@/lib/app/store";
import { Analizando } from "./Analizando";

const FORMATOS: [Formato, string, string][] = [
  ["primera", "Mi primera carrera", "Todavía no he competido"],
  ["siguiente", "Mi siguiente carrera", "Ya he competido"],
];

/** Test de Origen: eliges formato y va una pantalla por gen. Preguntas y pantallas en docs/test-origen.md. */
function Origen() {
  const router = useRouter();
  const [formato, setFormato] = useState<Formato | null>(null);
  const [i, setI] = useState(0);
  const [a, setA] = useState<Respuestas>({});
  const [analizando, setAnalizando] = useState(false);
  const timer = useRef<number | null>(null);

  // Next guarda la pantalla oculta al navegar: al salir se borra el test a medias, para que no se mezclen
  // respuestas viejas con las nuevas (en «¿Dónde se te escapó el tiempo?» volver a pulsar una opción la quita).
  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
      setFormato(null);
      setI(0);
      setA({});
      setAnalizando(false);
    },
    [],
  );

  const empezar = (f: Formato | null) => {
    if (timer.current) window.clearTimeout(timer.current);
    setFormato(f);
    setI(0);
    setA({});
    setAnalizando(false);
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

  if (analizando)
    return (
      <Analizando
        onFin={() => {
          acciones.guardarResultado(puntuar(formato, a, dkey(hoy())));
          router.push("/app/origen/resultado");
          // Next conserva el estado al navegar: se limpia para que «Repetir el test» empiece de cero
          timer.current = window.setTimeout(() => empezar(null), 800);
        }}
      />
    );

  const pantallas = TEST[formato];
  const p = pantallas[i];
  const ultima = i === pantallas.length - 1;
  const respondida = (q: Pregunta, r: Respuestas) => q.tipo !== "opciones" || r[q.id] !== undefined;
  // La segunda pregunta aparece al responder la primera
  const visibles = p.qs.filter((_, k) => k === 0 || respondida(p.qs[k - 1], a));
  const completa = p.qs.every((q) => respondida(q, a));
  const libre = p.qs.at(-1)!.tipo !== "opciones"; // acaba en una pregunta que se puede saltar
  const valor = a[p.qs.at(-1)!.id];
  const vacia = Array.isArray(valor) ? !valor.length : !valor;

  const ir = (n: number) => {
    setI(n);
    window.scrollTo(0, 0);
  };
  const avanzar = () => {
    if (timer.current) window.clearTimeout(timer.current);
    if (ultima) setAnalizando(true);
    else ir(i + 1);
  };

  const elegir = (q: Pregunta, j: number) => {
    const sel = a[q.id];
    if (q.tipo === "varias") {
      const prev = Array.isArray(sel) ? sel : [];
      if (prev.includes(j)) setA({ ...a, [q.id]: prev.filter((x) => x !== j) });
      else if (prev.length < q.max) setA({ ...a, [q.id]: [...prev, j] });
      return;
    }
    setA({ ...a, [q.id]: j });
    if (timer.current) window.clearTimeout(timer.current);
    // Solo la última pregunta de la pantalla pasa a la siguiente
    if (q === p.qs.at(-1)) timer.current = window.setTimeout(avanzar, 260);
  };

  return (
    <div className={`a-quiz ${p.gen ? "de-gen" : ""}`} style={p.gen && genStyle(p.gen)}>
      <div className="a-prog" style={{ gridTemplateColumns: `repeat(${pantallas.length}, 1fr)` }} aria-hidden="true">
        {pantallas.map((x, k) => (
          <i key={x.id} className={k <= i ? "on" : ""} />
        ))}
      </div>
      <p className="mono dim" aria-live="polite">
        Origen · Paso {i + 1} de {pantallas.length}
      </p>
      <div className="a-q" key={p.id}>
        {p.gen && (
          <div className="a-q-gen">
            <Badge k={p.gen} color={GEN[p.gen].texto} />
            <span>{GEN[p.gen].nombre}</span>
          </div>
        )}
        {visibles.map((q, k) => (
          <Bloque key={q.id} q={q} primera={k === 0} dos={p.qs.length > 1} sel={a[q.id]} elegir={(j) => elegir(q, j)} poner={(v) => setA({ ...a, [q.id]: v })} />
        ))}
      </div>
      <div className="a-quiz-foot">
        <div className="a-row" style={{ marginTop: 0 }}>
          <button type="button" className="a-btn ghost" onClick={() => (i > 0 ? ir(i - 1) : empezar(null))}>
            <Icon n="atras" size={18} /> Atrás
          </button>
          {completa && (
            <button type="button" className="a-btn" onClick={avanzar}>
              {ultima ? "Ver mi gen" : libre && vacia ? "Saltar" : "Siguiente"} <Icon n="flecha" size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Una pregunta con sus respuestas. La segunda de la pantalla se coloca a la vista al aparecer. */
function Bloque({ q, primera, dos, sel, elegir, poner }: {
  q: Pregunta;
  primera: boolean;
  /** Respuestas en dos columnas, para que quepan dos preguntas en el móvil */
  dos: boolean;
  sel: Respuestas[string];
  elegir: (j: number) => void;
  poner: (v: number | undefined) => void;
}) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (primera) return;
    const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    caja.current?.scrollIntoView({ block: "nearest", behavior: suave ? "smooth" : "auto" });
  }, [primera]);

  const H = primera ? "h1" : "h2";
  const pista = q.tipo === "varias" ? `Elige hasta ${q.max}` : q.tipo === "tiempo" ? "Opcional" : "";
  const pressed = (j: number) => (Array.isArray(sel) ? sel.includes(j) : sel === j);
  const lleno = q.tipo === "varias" && Array.isArray(sel) && sel.length >= q.max;
  const minutos = typeof sel === "number" ? sel : 0;
  const tiempo = (h: number, m: number) => poner(Math.min(5, h) * 60 + Math.min(59, m) || undefined);

  return (
    <div ref={caja} className={`a-bloque ${primera ? "" : "segunda"}`} role="group" aria-labelledby={`q-${q.id}`}>
      <H id={`q-${q.id}`} className="a-h2">
        {q.q}
      </H>
      {pista && <p className="mono dim a-pista">{pista}</p>}
      {q.tipo === "tiempo" ? (
        <div className="a-crono">
          {(
            [
              ["h", "Horas", Math.floor(minutos / 60), (v: number) => tiempo(v, minutos % 60), 5],
              ["m", "Minutos", minutos % 60, (v: number) => tiempo(Math.floor(minutos / 60), v), 59],
            ] as const
          ).map(([k, t, v, pon, max], n) => (
            <Fragment key={k}>
              {n > 0 && (
                <span className="sep" aria-hidden="true">
                  :
                </span>
              )}
              <label>
                <select aria-label={t} value={minutos ? v : ""} onChange={(e) => pon(Number(e.target.value) || 0)}>
                  {!minutos && <option value="">--</option>}
                  {Array.from({ length: max + 1 }, (_, x) => (
                    <option key={x} value={x}>
                      {String(x).padStart(2, "0")}
                    </option>
                  ))}
                </select>
                <small>{k === "h" ? "h" : "min"}</small>
              </label>
            </Fragment>
          ))}
        </div>
      ) : (
        <div className={dos ? "a-opts dos" : "a-opts"}>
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
  );
}

export default function Page() {
  return (
    <Ready>
      <Origen />
    </Ready>
  );
}
