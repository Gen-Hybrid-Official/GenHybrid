"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type WheelEvent } from "react";
import { Badge } from "./Badge";
import { GENES } from "./data";

/**
 * Slider del hero: los paneles van por dentro de un cilindro (CSS 3D) y giran.
 * Cada panel se corta en tiras verticales; cada tira lleva la cara completa
 * desplazada, así foto Y tipografía se curvan con el panel.
 */
const N = GENES.length;
const STRIPS = 22;
const ARC = 44; // grados que ocupa cada panel
const GAP = 2.5; // grados entre paneles
const ASPECT = 0.8; // ancho / alto del panel (4:5)
const AUTOPLAY_MS = 6500;
const phi = (k: number) => ARC / 2 - ((k + 0.5) * ARC) / STRIPS;

/** `flechas`: en ordenador muestra dos flechas pequeñas bajo la línea de carga (con ratón no se puede deslizar). */
export function HeroCylinder({ initial = 0, flechas = false }: { initial?: number; flechas?: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const cylRef = useRef<HTMLDivElement>(null);
  const pnlRefs = useRef<(HTMLDivElement | null)[]>([]);
  const barRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const st = useRef({ R: 1000, pos: initial, target: initial, yaw0: -3, yaw: -3, pitch: 2, raf: 0, reduce: false });
  const [cur, setCur] = useState(initial);
  const curRef = useRef(initial);

  const render = useCallback(() => {
    const s = st.current;
    const cyl = cylRef.current;
    if (!cyl) return;
    cyl.style.transform = `translateZ(${s.R}px) rotateX(${s.pitch}deg) rotateY(${s.yaw}deg)`;
    pnlRefs.current.forEach((p, i) => {
      if (!p) return;
      let d = i - s.pos;
      d = (((d + N / 2) % N) + N) % N - N / 2; // distancia circular
      const a = -d * (ARC + GAP);
      p.style.transform = `rotateY(${a}deg)`;
      // oscurecido continuo: 0 en el actual, 0,55 en los vecinos y negro del todo a 1,5.
      // Así ningún panel aparece ni desaparece de golpe al avanzar.
      const ad = Math.abs(d);
      const dim = ad <= 1 ? ad * 0.68 : Math.min(1, 0.68 + (ad - 1) * 0.64);
      const far = ad >= 1.5;
      p.style.setProperty("--dim", dim.toFixed(3));
      for (const el of p.children as HTMLCollectionOf<HTMLElement>) {
        const ga = Math.abs(a + Number(el.dataset.phi));
        el.style.visibility = far || ga > 84 ? "hidden" : "visible";
      }
    });
  }, []);

  const layout = useCallback(() => {
    const stage = stageRef.current, wrap = wrapRef.current, cyl = cylRef.current;
    if (!stage || !wrap || !cyl) return;
    const W = stage.clientWidth, H = stage.clientHeight;
    const desktop = window.matchMedia("(min-width: 900px)").matches;
    const axis = desktop ? 0.66 : 0.5;
    const panelW = desktop ? Math.min(W * 0.25, H * 0.7 * ASPECT) : Math.min(W * 0.66, H * 0.78 * ASPECT);
    const panelH = panelW / ASPECT;
    // ancho de tira entero: evita costuras y temblores al girar
    const sw = Math.max(4, Math.round(panelW / STRIPS));
    const fw = sw * STRIPS;
    const R = sw / (2 * Math.tan(((ARC / STRIPS) * Math.PI) / 360));
    const s = st.current;
    s.R = R;
    s.yaw0 = desktop ? -3 : 0;
    s.yaw = s.yaw0;
    wrap.style.perspective = `${Math.round(R * 1.15)}px`;
    wrap.style.perspectiveOrigin = `${axis * 100}% 50%`;
    cyl.style.left = `${Math.round(axis * W)}px`;
    cyl.style.top = `${Math.round((H - panelH) / 2)}px`;
    cyl.style.height = `${Math.round(panelH)}px`;
    pnlRefs.current.forEach((p) =>
      p?.querySelectorAll<HTMLElement>(".strip").forEach((el, k) => {
        el.style.width = `${sw + 2}px`;
        el.style.marginLeft = `${-(sw + 2) / 2}px`;
        // las tiras pares van 0,6 px por delante: el solape no se disputa la profundidad (evita el parpadeo en las uniones)
        el.style.transform = `rotateY(${phi(k)}deg) translateZ(${-R + (k % 2) * 0.6}px)`;
        const face = el.firstElementChild as HTMLElement;
        face.style.width = `${fw}px`;
        face.style.left = `${-k * sw + 1}px`;
      }),
    );
    render();
    // Línea de carga justo debajo de la tarjeta grande y de su mismo ancho. Se proyecta la tarjeta con la
    // misma geometría del CSS (cilindro, giro y perspectiva) en vez de medir las tiras en 3D con
    // getBoundingClientRect, que en Safari da medidas enormes y dejaba la línea larguísima.
    const P = R * 1.15;
    const rad = Math.PI / 180;
    const cy = Math.cos(s.yaw0 * rad), sy = Math.sin(s.yaw0 * rad);
    const cp = Math.cos(2 * rad), sp = Math.sin(2 * rad);
    let minX = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let k = 0; k <= 20; k++) {
      const th = (-ARC / 2 + (ARC * k) / 20) * rad;
      // punto del borde inferior de la tarjeta de delante
      let x = -R * Math.sin(th), y = panelH / 2, z = -R * Math.cos(th);
      [x, z] = [x * cy + z * sy, -x * sy + z * cy]; // rotateY(yaw)
      [y, z] = [y * cp - z * sp, y * sp + z * cp]; // rotateX(pitch)
      z += R; // translateZ(R)
      const f = P / (P - z);
      minX = Math.min(minX, axis * W + x * f);
      maxX = Math.max(maxX, axis * W + x * f);
      maxY = Math.max(maxY, H / 2 + y * f);
    }
    const left = Math.round(minX), width = Math.round(maxX - minX);
    const top = Math.round(Math.min(maxY + 12, H - 6));
    const bar = barRef.current;
    if (bar) {
      bar.style.left = `${left}px`;
      bar.style.width = `${width}px`;
      bar.style.top = `${top}px`;
    }
    const nav = navRef.current;
    if (nav) {
      nav.style.left = `${Math.round(minX + (maxX - minX) / 2)}px`;
      nav.style.top = `${top + 14}px`;
    }
  }, [render]);

  const tickRef = useRef<() => void>(() => {});
  const tick = useCallback(() => {
    const s = st.current;
    const delta = s.target - s.pos;
    s.pos += delta * 0.075;
    if (Math.abs(delta) < 0.002) {
      s.pos = s.target;
      render();
      s.raf = 0;
      return;
    }
    render();
    s.raf = requestAnimationFrame(tickRef.current);
  }, [render]);
  useEffect(() => {
    tickRef.current = tick;
  }, [tick]);

  const go = useCallback(
    (i: number) => {
      const n = ((i % N) + N) % N;
      const s = st.current;
      if (n === curRef.current) return;
      let step = n - ((Math.round(s.target) % N) + N) % N; // camino más corto
      if (step > N / 2) step -= N;
      if (step < -N / 2) step += N;
      s.target = Math.round(s.target) + step;
      curRef.current = n;
      setCur(n);
      if (s.reduce) {
        s.pos = s.target;
        render();
      } else if (!s.raf) {
        s.raf = requestAnimationFrame(tick);
      }
    },
    [render, tick],
  );

  // medidas + preferencia de movimiento
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    st.current.reduce = mq.matches;
    const onMq = () => (st.current.reduce = mq.matches);
    mq.addEventListener("change", onMq);
    layout();
    const ro = new ResizeObserver(layout);
    if (stageRef.current) ro.observe(stageRef.current);
    const s = st.current;
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", onMq);
      // Al salir de la pantalla (Next guarda la página oculta y la recupera al volver) se cancela el giro en curso.
      // Hay que dejar raf a 0 y la posición en su destino: si no, `go` cree que ya hay un giro en marcha
      // y no vuelve a arrancarlo, y la tarjeta grande se queda quieta mientras la línea de carga sigue.
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.pos = s.target;
    };
  }, [layout]);

  // El avance automático lo marca la línea de carga: al llenarse (onAnimationEnd) pasa a la siguiente.
  // Con «reducir movimiento» la línea no se anima y no hay avance automático.

  const onMove = (e: PointerEvent) => {
    const s = st.current;
    if (s.reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    s.yaw = s.yaw0 + (x - 0.5) * -6;
    s.pitch = 2 + (0.5 - y) * -4;
    if (!s.raf) render();
  };
  const onLeave = () => {
    const s = st.current;
    s.yaw = s.yaw0;
    s.pitch = 2;
    if (!s.raf) render();
  };
  const touchX = useRef<number | null>(null);
  // Trackpad del ordenador: deslizar en horizontal con dos dedos también pasa de tarjeta
  const wheel = useRef({ acc: 0, until: 0 });
  const onWheel = (e: WheelEvent) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    const w = wheel.current;
    const now = performance.now();
    if (now < w.until) return;
    w.acc += e.deltaX;
    if (Math.abs(w.acc) > 60) {
      go(cur + (w.acc > 0 ? 1 : -1));
      w.acc = 0;
      w.until = now + 700;
    }
  };
  const mouseX = useRef<number | null>(null);

  const g = GENES[cur];
  return (
    <>
      <div
        className="stage"
        ref={stageRef}
        onPointerMove={onMove}
        onWheel={onWheel}
        onPointerLeave={(e) => {
          onLeave();
          if (e.pointerType === "mouse") mouseX.current = null;
        }}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") mouseX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (e.pointerType !== "mouse" || mouseX.current === null) return;
          const d = e.clientX - mouseX.current;
          if (Math.abs(d) > 40) go(cur + (d < 0 ? 1 : -1));
          mouseX.current = null;
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(cur + 1);
          else if (e.key === "ArrowLeft") go(cur - 1);
        }}
        tabIndex={0}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const d = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(d) > 40) go(cur + (d < 0 ? 1 : -1));
          touchX.current = null;
        }}
        aria-roledescription="carrusel"
        aria-label="Los cuatro elementos"
      >
        <div className="ring-wrap" ref={wrapRef} aria-hidden="true">
          <div className="cyl" ref={cylRef}>
            {GENES.map((gen, i) => (
              <div
                key={gen.k}
                ref={(el) => {
                  pnlRefs.current[i] = el;
                }}
                className={`pnl${i === cur ? " on" : ""}`}
                style={{ "--g": gen.color, "--gt": gen.texto, "--ct": gen.texto } as CSSProperties}
              >
                {Array.from({ length: STRIPS }, (_, k) => (
                  <div key={k} className="strip" data-phi={phi(k)}>
                    <div className="face">
                      <div className="ph" style={{ backgroundImage: `url(${gen.img})`, backgroundPosition: gen.pos }} />
                      <div className="tint" />
                      <div className="shade" />
                      <div className="s-data">
                        <span className="s-chips">
                          <span className="chip">{gen.chip}</span>
                          <span className="chip ghost">{gen.tag}</span>
                        </span>
                      </div>
                      <div className="s-copy">
                        <Badge k={gen.k} />
                        <em className="s-verb">{gen.verbo}.</em>
                        <div className="s-name">
                          <span>{gen.nombre}</span>
                        </div>
                      </div>
                      <div className="dim" />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div
          className="cyl-bar"
          ref={barRef}
          style={{ "--g": g.color, "--gt": g.texto, "--dur": `${AUTOPLAY_MS}ms` } as CSSProperties}
          aria-hidden="true"
        >
          <i key={cur} onAnimationEnd={() => go(cur + 1)} />
        </div>
        {flechas && (
          <div className="cyl-nav" ref={navRef}>
            <button type="button" onClick={() => go(cur - 1)} aria-label="Elemento anterior">
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button type="button" onClick={() => go(cur + 1)} aria-label="Elemento siguiente">
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {g.nombre}: {g.verbo}. {g.tag}. {g.desc}
        </p>
      </div>

    </>
  );
}
