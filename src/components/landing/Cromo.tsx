import type { CSSProperties } from "react";
import Image from "next/image";
import { Badge, GenIcon } from "./Badge";
import { GenHFotos } from "./GenHFotos";
import { GENES, STATS, type Gen } from "./data";

const LABELS = ["VIE", "AGU", "TIE", "FUE"];

type Props = {
  gen: Gen;
  /** Cromo del Gen H: sin foto (hueco para la del usuario) y los cuatro genes al 100 */
  genH?: boolean;
  tilt?: boolean;
  sizes?: string;
  className?: string;
};

export function Cromo({ gen, genH = false, tilt = true, sizes = "320px", className = "" }: Props) {
  const stats = genH ? [100, 100, 100, 100] : STATS[gen.k];
  const style = { "--c": gen.color, "--ct": gen.texto } as CSSProperties;
  return (
    <div
      className={`cromo ${genH ? "genh" : ""} ${className}`}
      style={style}
      data-tilt={tilt ? "" : undefined}
      role="img"
      aria-label={genH ? "Cromo del Gen H con los cuatro genes encendidos" : `Cromo con gen dominante ${gen.nombre}`}
    >
      <div className="in">
        <div className="top">
          <span>Tu cromo</span>
          <b>Gen Hybrid</b>
        </div>
        {genH ? (
          <GenHFotos />
        ) : (
          <div className="pic">
            <Image src={gen.img} alt="" fill sizes={sizes} style={{ objectPosition: gen.pos }} />
            <div className="tt" />
            <span className="num">Nº 0{GENES.indexOf(gen) + 1}</span>
          </div>
        )}
        <div className="foot">
          <div>
            <div className="lbl">{genH ? "Meta alcanzada" : "Gen dominante"}</div>
            <div className="nm">{genH ? "Gen H" : gen.nombre}</div>
          </div>
          {genH ? (
            <div className="dots4">
              {GENES.map((g) => (
                <span key={g.k} style={{ "--k": g.texto } as CSSProperties}>
                  <GenIcon k={g.k} />
                </span>
              ))}
            </div>
          ) : (
            <Badge k={gen.k} />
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
      <div className="holo" />
      <div className="shine" />
    </div>
  );
}
