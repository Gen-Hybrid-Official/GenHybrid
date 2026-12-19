"use client";

import type { CSSProperties } from "react";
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
  gen, niveles, foto, fotoPos, ejemplo = false, alias, genH = false, etiqueta, className = "",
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
}) {
  const g = GEN[gen];
  const stats = genH && !niveles ? [100, 100, 100, 100] : GEN_ORDER.map((k) => Math.round(((niveles?.[k] ?? 0) / 3) * 100));
  const style = { "--c": g.color, "--ct": g.texto } as CSSProperties;
  return (
    <div
      className={`cromo a-cromo ${genH ? "genh" : ""} ${className}`}
      style={style}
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
    </div>
  );
}
