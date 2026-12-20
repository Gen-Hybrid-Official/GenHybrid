import Image from "next/image";

/**
 * Fotos de stock de la webapp (licencia Unsplash, uso gratuito), servidas desde su CDN como pide su guía.
 * Créditos en public/genes/CREDITOS.md. Van en blanco y negro y fundidas a negro, como el resto de fotos.
 */
const FOTOS: Record<"forja" | "batalla", { id?: string; local?: string; pos: string }> = {
  // La Forja: foto del equipo (zancadas con saco), en vez de la de halterofilia de Unsplash
  forja: { local: "/fotos/forja.jpg", pos: "50% 35%" },
  batalla: { id: "1780398488343-938f2708b105", pos: "35% 40%" },
};

export function FotoStock({ foto, sizes = "100vw" }: { foto: keyof typeof FOTOS; sizes?: string }) {
  const { id, local, pos } = FOTOS[foto];
  const src = (w: number) => `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop`;
  return (
    <div className={`a-stock ${foto}`} aria-hidden="true">
      {local ? (
        <Image src={local} alt="" fill sizes={sizes} style={{ objectPosition: pos }} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src(1200)} srcSet={[640, 1200, 2000].map((w) => `${src(w)} ${w}w`).join(", ")} sizes={sizes} alt="" decoding="async" style={{ objectPosition: pos }} />
      )}
    </div>
  );
}
