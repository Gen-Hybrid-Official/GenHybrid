"use client";

import { useEffect, useState } from "react";

/**
 * Fotos de perfil que se van turnando en el cromo del Gen H: «este cromo puede ser el tuyo».
 * Retratos de Unsplash (licencia Unsplash, uso gratuito), servidos desde su CDN como pide su guía.
 * Créditos en public/genes/CREDITOS.md.
 */
const FOTOS = [
  "1689897229406-0f600543bb8d",
  "1516224498413-84ecf3a1e7fd",
  "1776705865312-499403de53c7",
  "1770664612860-1f69b26b1682",
  "1683848644087-c3cb69b77d4f",
  "1780250537990-997ef0f6b8e5",
];
const src = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=640&h=800&fit=crop&crop=faces&q=70&auto=format`;

export function GenHFotos() {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % FOTOS.length), 2600);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="pic genh-fotos">
      {FOTOS.map((id, n) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={id} src={src(id)} alt="" loading="lazy" decoding="async" data-on={n === i || undefined} />
      ))}
    </div>
  );
}
