"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { Badge, GenIcon } from "@/components/landing/Badge";
import { GEN, GENES } from "@/components/landing/data";
import { GEN_ORDER, type GenKey } from "@/lib/app/data";
import type { Niveles } from "@/lib/app/store";

const LABELS = ["VIE", "AGU", "TIE", "FUE"];

/**
 * Cromo del usuario: el mismo diseño que el de la landing (clases .cromo de globals.css),
 * con su foto, su alias y sus niveles reales. Con genH muestra el cromo del Gen H.
 */
export function CromoUser({
  gen, niveles, foto, fotoPos, ejemplo = false, alias, genH = false, etiqueta, className = "", vivo = false, brillo = false,
}: {
  gen: GenKey;
  niveles?: Niveles | null;
  foto?: string;
  /** object-position de la foto */
  fotoPos?: string;
  /** La foto es de ejemplo: lo dice en el cromo */
  ejemplo?: boolean;
  alias?: string;
  genH?: boolean;
  etiqueta?: string;
  className?: string;
  /** Cromo «vivo»: entra girando, se inclina con el ratón o el dedo, y en reposo se mece con el brillo holográfico */
  vivo?: boolean;
  /** Holograma y reflejo quietos (para la imagen de compartir) */
  brillo?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!vivo || !c || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const poner = (x: number, y: number, fuerza: number) => {
      c.style.setProperty("--ry", `${(x - 0.5) * fuerza}deg`);
      c.style.setProperty("--rx", `${(0.5 - y) * fuerza}deg`);
      c.style.setProperty("--gx", `${x * 100}%`);
      c.style.setProperty("--gy", `${y * 100}%`);
      c.style.setProperty("--hx", `${x * 100}%`);
      c.style.setProperty("--hy", `${y * 100}%`);
    };
    let tocando = 0;
    const mover = (cx: number, cy: number, fuerza: number) => {
      const r = c.getBoundingClientRect();
      tocando = performance.now();
      poner(Math.min(1, Math.max(0, (cx - r.left) / r.width)), Math.min(1, Math.max(0, (cy - r.top) / r.height)), fuerza);
    };
    const onPointer = (e: PointerEvent) => e.pointerType === "mouse" && mover(e.clientX, e.clientY, 18);
    const onTouch = (e: TouchEvent) => e.touches[0] && mover(e.touches[0].clientX, e.touches[0].clientY, 24);
    // En reposo se mece solo: así el brillo se ve también en el móvil sin tocarlo
    let raf = 0;
    const t0 = performance.now();
    const mecer = (t: number) => {
      if (t - tocando > 1400) {
        const k = (t - t0) / 1000;
        poner(0.5 + Math.sin(k * 0.9) * 0.32, 0.5 + Math.cos(k * 0.7) * 0.22, 20);
      }
      raf = requestAnimationFrame(mecer);
    };
    raf = requestAnimationFrame(mecer);
    c.addEventListener("pointermove", onPointer);
    c.addEventListener("touchstart", onTouch, { passive: true });
    c.addEventListener("touchmove", onTouch, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      c.removeEventListener("pointermove", onPointer);
      c.removeEventListener("touchstart", onTouch);
      c.removeEventListener("touchmove", onTouch);
    };
  }, [vivo]);
  const g = GEN[gen];
  const stats = genH && !niveles ? [100, 100, 100, 100] : GEN_ORDER.map((k) => Math.round(((niveles?.[k] ?? 0) / 3) * 100));
  const style = { "--c": g.color, "--ct": g.texto } as CSSProperties;
  return (
    <div
      ref={ref}
      className={`cromo a-cromo ${genH ? "genh" : ""} ${vivo ? "a-vivo" : ""} ${className}`}
      style={style}
      data-tilt={vivo ? "" : undefined}
      role="img"
      aria-label={genH ? `Cromo del Gen H${alias ? ` de ${alias}` : ""}` : `Cromo${alias ? ` de ${alias}` : ""}, gen dominante ${g.nombre}`}
    >
      <div className="in">
        <div className="top">
          <span>{alias || "Tu cromo"}</span>
          <b>Gen Hybrid</b>
        </div>
        <div className={`pic ${foto ? "" : "empty"}`}>
          {foto ? (
            <>
              {/* Foto local en data URL: next/image no aporta nada aquí */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={foto} alt="" style={fotoPos ? { objectPosition: fotoPos } : undefined} />
              {!genH && <div className="tt" />}
              {ejemplo && <span className="a-cromo-ej">Foto de ejemplo</span>}
            </>
          ) : (
            <span className="a-cromo-empty">
              <GenIcon k={gen} />
              Tu foto
            </span>
          )}
          <span className="num">Nº 0{GENES.indexOf(g) + 1}</span>
        </div>
        <div className="foot">
          <div>
            <div className="lbl">{etiqueta ?? (genH ? "Meta alcanzada" : "Gen dominante")}</div>
            <div className="nm">{genH ? "Gen H" : g.nombre}</div>
          </div>
          {genH ? (
            <div className="dots4">
              {GENES.map((x) => (
                <span key={x.k} style={{ "--k": x.texto } as CSSProperties}>
                  <GenIcon k={x.k} />
                </span>
              ))}
            </div>
          ) : (
            <Badge k={gen} />
          )}
        </div>
        <div className="stats">
          {LABELS.map((l, i) => (
            <span key={l} className="stat">
              {l} {stats[i]}
              <i style={{ "--v": `${stats[i]}%`, "--sc": GENES[i].texto } as CSSProperties} />
            </span>
          ))}
        </div>
      </div>
      <span className="corner c1" />
      <span className="corner c2" />
      <span className="corner c3" />
      <span className="corner c4" />
      {(vivo || brillo) && <div className="holo" />}
      {(vivo || brillo) && <div className="shine" />}
    </div>
  );
}
