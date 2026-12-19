"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { GenIcon } from "@/components/landing/Badge";
import { GEN } from "@/components/landing/data";
import { GEN_ORDER, MONTHS, type Carrera, type GenKey } from "@/lib/app/data";
import { enCien, estadoGen, parseD } from "@/lib/app/logic";
import type { Niveles } from "@/lib/app/store";
import { Icon } from "./Icon";

export const genStyle = (k: GenKey) => ({ "--k": GEN[k].texto, "--kc": GEN[k].color }) as CSSProperties;

/** Grupo de chips con aria-pressed (selección única). */
export function Chips<T extends string>({
  label, options, value, onChange, gen,
}: {
  label: string;
  options: readonly T[];
  value: T | null | undefined;
  onChange: (v: T) => void;
  gen?: (v: T) => GenKey | undefined;
}) {
  return (
    <div className="a-chips" role="group" aria-label={label}>
      {options.map((o) => {
        const g = gen?.(o);
        return (
          <button key={o} type="button" className="a-chip" aria-pressed={value === o} onClick={() => onChange(o)} style={g ? genStyle(g) : undefined}>
            {g && <GenIcon k={g} />}
            {o}
          </button>
        );
      })}
    </div>
  );
}

/** Lo que ha subido un gen desde el test, en la escala del cromo (0–100). */
export function Subida({ de, a }: { de: number; a: number }) {
  const d = enCien(a) - enCien(de);
  return d > 0 ? <span className="a-sube mono"> +{d}</span> : null;
}

/** Nivel de cada gen: apagado / chispa / encendido, en el color del gen. */
export function GenBars({ niveles, base, compact = false }: { niveles: Niveles; /** Niveles del test, para ver lo forjado */ base?: Niveles; compact?: boolean }) {
  return (
    <ul className={`a-genes ${compact ? "compact" : ""}`}>
      {GEN_ORDER.map((k) => {
        const v = niveles[k];
        const e = estadoGen(v);
        return (
          <li key={k} className={e.k} style={genStyle(k)}>
            <GenIcon k={k} />
            <span className="nm">{GEN[k].nombre}</span>
            <span className="lv">
              {e.t}
              {base && <Subida de={base[k]} a={v} />}
              {!compact && <span className="mono"> · {e.d}</span>}
            </span>
            <span className="gb" aria-hidden="true">
              <i style={{ width: `${Math.max(6, (v / 3) * 100)}%` }} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function Pill({ children, tone }: { children: ReactNode; tone?: "aviso" | "lima" }) {
  return <span className={`a-pill ${tone ?? ""}`}>{children}</span>;
}

export function RaceRow({ r, van, estado }: { r: Carrera; /** Sin cuenta no se enseña */ van?: number; estado?: string }) {
  const d = parseD(r.inicio);
  return (
    <Link href={`/app/batalla/${r.id}`} className="a-race">
      <span className="dt">
        <b>{d.getDate()}</b>
        <span className="mono">{MONTHS[d.getMonth()].slice(0, 3)}</span>
      </span>
      <span className="bd">
        <span className="mono dim">{r.marca}</span>
        <span className="a-h3">{r.nombre}</span>
        <span className="meta">
          {van !== undefined && (
            <Pill>
              <Icon n="usuarios" size={14} /> {van} de la Gen H van
            </Pill>
          )}
          {estado && <Pill tone="lima">{estado}</Pill>}
          {r.aviso && <Pill tone="aviso">Suele agotarse</Pill>}
          {r.provisional && <Pill tone="aviso">Fecha provisional</Pill>}
        </span>
      </span>
      <Icon n="flecha" className="go" />
    </Link>
  );
}

/** Hoja modal con <dialog>: foco atrapado, Escape cierra. */
export function Sheet({
  open, onClose, title, children, wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`a-sheet ${wide ? "wide" : ""}`}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="a-sheet-in">
        <div className="a-sheet-head">
          <h2 className="a-h2">{title}</h2>
          <button type="button" className="a-iconbtn" onClick={onClose} aria-label="Cerrar">
            <Icon n="cerrar" />
          </button>
        </div>
        {open && children}
      </div>
    </dialog>
  );
}

export function Ejemplo({ children }: { children: ReactNode }) {
  return <p className="a-ejemplo mono">{children}</p>;
}
