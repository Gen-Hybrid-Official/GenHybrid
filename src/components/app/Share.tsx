"use client";

import { useState, type ReactNode } from "react";
import { Badge, GenIcon } from "@/components/landing/Badge";
import { GEN, GENES } from "@/components/landing/data";
import { HybridMark } from "@/components/HybridMark";
import { FGOAL, type Carrera, type GenKey } from "@/lib/app/data";
import { Icon } from "./Icon";
import { Sheet, genStyle } from "./ui";

/** Tarjeta en formato story (9:16) para hacer captura y subirla. */
export function Story({ gen, kicker, children, foot }: { gen: GenKey | "h"; kicker: string; children: ReactNode; foot: ReactNode }) {
  const style = gen === "h" ? undefined : genStyle(gen);
  return (
    <div className={`a-story ${gen === "h" ? "genh" : ""}`} style={style}>
      <div className="a-story-top">
        <HybridMark size={24} />
        <span className="mono">{kicker}</span>
      </div>
      <div className="a-story-mid">{children}</div>
      <p className="a-story-foot">{foot}</p>
    </div>
  );
}

export function StoryGen({ gen }: { gen: GenKey }) {
  const g = GEN[gen];
  return (
    <Story gen={gen} kicker="Mi origen" foot={<>Naciste de un elemento. <em>¿Cuál es el tuyo?</em></>}>
      <div className="a-story-badge">
        <Badge k={gen} color={g.texto} />
      </div>
      <p className="mono dim">Soy</p>
      <p className="a-story-big" style={{ color: g.texto }}>
        {g.nombre}
      </p>
    </Story>
  );
}

export function StoryCarrera({ r, gen }: { r: Carrera; gen: GenKey }) {
  return (
    <Story gen={gen} kicker="Mi próxima batalla" foot={<>¿Quién de la Gen H <em>se viene?</em></>}>
      <p className="mono dim">Voy a</p>
      <p className="a-story-big sm">{r.nombre}</p>
      <p className="mono">{r.fechas}</p>
      <div className="a-story-badge sm">
        <Badge k={gen} color={GEN[gen].texto} />
      </div>
    </Story>
  );
}

export function StoryForja({ dias, dia, gen, rango, cuenta }: { dias: number; dia: number; gen: GenKey; rango: string; cuenta: Record<GenKey, number> }) {
  const forjado = dias >= FGOAL;
  return (
    <Story
      gen={forjado ? "h" : gen}
      kicker={`La Forja · día ${dia}`}
      foot={forjado ? <>Gen H. <em>Forjado</em> antes de Reyes.</> : <>Me estoy forjando. <em>¿Te unes?</em></>}
    >
      <p className="a-story-big">
        {Math.min(dias, FGOAL)}/{FGOAL}
      </p>
      <p className="mono">entrenos · {rango}</p>
      <div className="a-story-genes">
        {GENES.map((g) => (
          <span key={g.k} style={genStyle(g.k)} className={cuenta[g.k] ? "on" : ""}>
            <GenIcon k={g.k} />
            <b className="mono">{cuenta[g.k]}</b>
          </span>
        ))}
      </div>
    </Story>
  );
}

/** Hoja de compartir: la tarjeta, copiar el texto y compartir con el sistema si se puede. */
export function ShareSheet({ open, onClose, texto, children }: { open: boolean; onClose: () => void; texto: string; children: ReactNode }) {
  const [msg, setMsg] = useState("");
  const canShare = typeof navigator !== "undefined" && "share" in navigator;
  const cerrar = () => {
    setMsg("");
    onClose();
  };
  return (
    <Sheet open={open} onClose={cerrar} title="Compartir">
      <div className="a-share">
        {children}
        <div className="a-row">
          <button
            type="button"
            className="a-btn ghost"
            onClick={() =>
              navigator.clipboard?.writeText(texto).then(
                () => setMsg("Texto copiado."),
                () => setMsg("No se pudo copiar."),
              )
            }
          >
            Copiar texto
          </button>
          {canShare && (
            <button type="button" className="a-btn" onClick={() => navigator.share({ text: texto }).catch(() => {})}>
              <Icon n="compartir" size={18} />
              Compartir
            </button>
          )}
        </div>
        <p className="a-note" role="status">
          {msg || "Haz una captura de la tarjeta y súbela a tus stories."}
        </p>
      </div>
    </Sheet>
  );
}
