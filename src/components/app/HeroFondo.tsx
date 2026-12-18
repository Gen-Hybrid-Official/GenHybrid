import Image from "next/image";
import type { CSSProperties } from "react";
import { GEN, GENES } from "@/components/landing/data";
import type { GenKey } from "@/lib/app/data";

/**
 * Fondo fotográfico del héroe, con el tratamiento de la landing: foto en blanco y negro,
 * teñida del color del gen y fundida a negro para que el texto se lea.
 * Sin gen: las cuatro fotos en bandas, como el cilindro de la landing.
 */
export function HeroFondo({ gen }: { gen?: GenKey }) {
  const fotos = gen ? [GEN[gen]] : GENES;
  return (
    <div className={`a-hero-bg ${gen ? "uno" : "cuatro"}`} aria-hidden="true">
      {fotos.map((g) => (
        <div key={g.k} className="ph" style={{ "--g": g.color } as CSSProperties}>
          <Image src={g.img} alt="" fill sizes={gen ? "(min-width: 900px) 60vw, 100vw" : "(min-width: 900px) 15vw, 25vw"} style={{ objectPosition: g.pos }} />
          <span className="tint" />
        </div>
      ))}
      <span className="veil" />
    </div>
  );
}
