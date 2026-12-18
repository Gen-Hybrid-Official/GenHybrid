"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import Image from "next/image";
import { Badge, GenIcon } from "./Badge";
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

export function HeroCylinder({ initial = 0 }: { initial?: number }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const cylRef = useRef<HTMLDivElement>(null);
  const pnlRefs = useRef<(HTMLDivElement | null)[]>([]);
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
      const far = Math.abs(d) > 1.35; // solo el actual y sus vecinos: los lejanos se ven de canto y parpadean
      p.style.setProperty("--dim", Math.min(0.7, Math.abs(d) * 0.55).toFixed(3));
      // solo se ocultan las tiras que miran hacia atrás; sin fundidos tira a tira (se veía entrecortado)
      for (const el of p.children as HTMLCollectionOf<HTMLElement>) {
        const ga = Math.abs(a + Number(el.dataset.phi));
        el.style.visibility = far || ga > 70 ? "hidden" : "visible";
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
      cancelAnimationFrame(s.raf);
    };
  }, [layout]);

  // avance automático
  useEffect(() => {
    if (st.current.reduce) return;
    const t = window.setTimeout(() => go(cur + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [cur, go]);

  const onMove = (e: PointerEvent) => {
    const s = st.current;
    if (s.reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    s.yaw = s.yaw0 + (x - 0.5) * -6;
    s.pitch = 2 + (0.5 - y) * -4;
    cylRef.current?.style.setProperty("--gx", `${x * 100}%`);
    cylRef.current?.style.setProperty("--gy", `${y * 100}%`);
    if (!s.raf) render();
  };
  const onLeave = () => {
    const s = st.current;
    s.yaw = s.yaw0;
    s.pitch = 2;
    if (!s.raf) render();
  };
  const touchX = useRef<number | null>(null);

  const g = GENES[cur];
  return (
    <>
      <div
        className="stage"
        ref={stageRef}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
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
                      <div className="glare" />
                      <div className="s-data">
                        <span className="s-chips">
                          <span className="chip">{gen.chip}</span>
                          <span className="chip ghost">{gen.tag}</span>
                        </span>
                        <span className="chip ghost">{gen.dato}</span>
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
        <p className="sr-only" aria-live="polite">
          {g.nombre}: {g.verbo}. {g.tag}. {g.desc}
        </p>
      </div>

      <div className="controls">
        <div className="thumbs" role="tablist" aria-label="Elegir elemento">
          {GENES.map((gen, i) => (
            <button
              key={gen.k}
              type="button"
              role="tab"
              aria-selected={i === cur}
              aria-label={gen.nombre}
              className={`thumb${i === cur ? " on" : ""}`}
              style={{ "--tc": gen.color, "--tc2": gen.texto } as CSSProperties}
              onClick={() => go(i)}
            >
              <Image src={gen.img} alt="" fill sizes="132px" style={{ objectPosition: gen.pos }} />
              <span className="tt" />
              <GenIcon k={gen.k} />
              <span className="mono">{gen.nombre}</span>
              <i className="prog" />
            </button>
          ))}
        </div>
        <div className="arrows">
          <button type="button" className="arrow ring" aria-label="Elemento anterior" onClick={() => go(cur - 1)}>
            ←
          </button>
          <button type="button" className="arrow ring" aria-label="Elemento siguiente" onClick={() => go(cur + 1)}>
            →
          </button>
        </div>
      </div>
    </>
  );
}
