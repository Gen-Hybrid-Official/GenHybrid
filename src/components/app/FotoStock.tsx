/**
 * Fotos de stock de la webapp (licencia Unsplash, uso gratuito), servidas desde su CDN como pide su guía.
 * Créditos en public/genes/CREDITOS.md. Van en blanco y negro y fundidas a negro, como el resto de fotos.
 */
const FOTOS = {
  forja: { id: "1741478551868-a17b1644228d", pos: "50% 60%" },
  batalla: { id: "1780398488343-938f2708b105", pos: "35% 40%" },
} as const;

export function FotoStock({ foto, sizes = "100vw" }: { foto: keyof typeof FOTOS; sizes?: string }) {
  const { id, pos } = FOTOS[foto];
  const src = (w: number) => `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop`;
  return (
    <div className={`a-stock ${foto}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src(1200)} srcSet={[640, 1200, 2000].map((w) => `${src(w)} ${w}w`).join(", ")} sizes={sizes} alt="" decoding="async" style={{ objectPosition: pos }} />
    </div>
  );
}
