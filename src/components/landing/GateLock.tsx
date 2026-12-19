"use client";

import { useEffect } from "react";

/**
 * Bloquea el scroll de la portada mientras está montada (también en iOS Safari).
 * Va con un efecto y no con CSS :has(), porque al navegar Next puede dejar la portada
 * oculta en el DOM y el bloqueo seguiría activo en /primera y /siguiente.
 */
export function GateLock() {
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("gate-lock");
    return () => html.classList.remove("gate-lock");
  }, []);
  return null;
}
