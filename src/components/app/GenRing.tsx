import { GenIcon } from "@/components/landing/Badge";
import { GEN } from "@/components/landing/data";
import { GEN_ORDER } from "@/lib/app/data";
import { estadoGen } from "@/lib/app/logic";
import type { Niveles } from "@/lib/app/store";
import { Subida, genStyle } from "./ui";

const R = 42;
const HUECO = 12; // grados entre cuartos (los extremos son redondeados)

/** Arco de círculo desde `a` grados (0 = arriba) y `largo` grados en el sentido del reloj. */
function arco(a: number, largo: number) {
  const p = (g: number) => {
    const r = ((g - 90) * Math.PI) / 180;
    return `${(50 + R * Math.cos(r)).toFixed(2)} ${(50 + R * Math.sin(r)).toFixed(2)}`;
  };
  return `M${p(a)} A${R} ${R} 0 0 1 ${p(a + largo)}`;
}

/**
 * Los cuatro genes en un círculo: un cuarto por gen, que se llena según su nivel.
 * Cuando los cuatro están encendidos, el círculo se cierra.
 */
export function GenRing({ niveles }: { niveles: Niveles }) {
  const encendidos = GEN_ORDER.filter((k) => estadoGen(niveles[k]).k === "encendido").length;
  const largo = 90 - HUECO;
  return (
    <div className="a-ring">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {GEN_ORDER.map((k, i) => {
          const a = i * 90 + HUECO / 2;
          const v = Math.min(1, Math.max(0.04, niveles[k] / 3));
          return (
            <g key={k} style={genStyle(k)}>
              <path d={arco(a, largo)} className="pista" />
              <path d={arco(a, largo * v)} className="nivel" />
            </g>
          );
        })}
      </svg>
      <p className="a-ring-c">
        <b>{encendidos}/4</b>
        <span>{encendidos === 1 ? "encendido" : "encendidos"}</span>
      </p>
    </div>
  );
}

/** Leyenda del círculo: icono, nombre, estado y lo que ha subido desde el test. */
export function GenLeyenda({ niveles, base }: { niveles: Niveles; base: Niveles }) {
  return (
    <ul className="a-ring-l">
      {GEN_ORDER.map((k) => (
        <li key={k} style={genStyle(k)}>
          <GenIcon k={k} />
          <span>
            <b>{GEN[k].nombre}</b>
            {estadoGen(niveles[k]).t}
            <Subida de={base[k]} a={niveles[k]} />
          </span>
        </li>
      ))}
    </ul>
  );
}
