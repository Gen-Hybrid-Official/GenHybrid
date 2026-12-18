"use client";

import { useEffect } from "react";

/** Al pulsar un cromo, crece un poco y vuelve a su tamaño (landing y webapp). */
export function CromoPop() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const c = (e.target as Element | null)?.closest?.<HTMLElement>(".cromo");
      if (!c) return;
      c.classList.remove("pop");
      void c.offsetWidth; // reinicia la animación si se pulsa seguido
      c.classList.add("pop");
    };
    const onEnd = (e: AnimationEvent) => {
      if (e.animationName === "cromo-pop") (e.target as HTMLElement).classList.remove("pop");
    };
    document.addEventListener("click", onClick);
    document.addEventListener("animationend", onEnd);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("animationend", onEnd);
    };
  }, []);
  return null;
}
