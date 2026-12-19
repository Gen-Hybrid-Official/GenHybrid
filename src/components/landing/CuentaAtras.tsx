"use client";

import { useSyncExternalStore } from "react";

/** Día del lanzamiento, contado en días de calendario de España. */
const LANZAMIENTO = Date.UTC(2026, 11, 20);
const DIA = 86_400_000;

function diasQueFaltan() {
  // en-CA da la fecha como AAAA-MM-DD
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  return Math.round((LANZAMIENTO - Date.parse(hoy)) / DIA);
}

/** Se revisa cada minuto: si la página sigue abierta a medianoche, el número cambia solo. */
function suscribir(avisar: () => void) {
  const id = setInterval(avisar, 60_000);
  return () => clearInterval(id);
}

/** Cuenta atrás en días. Se calcula en el navegador; después del lanzamiento no muestra nada. */
export function CuentaAtras() {
  const dias = useSyncExternalStore(suscribir, diasQueFaltan, () => null);
  if (dias === null || dias < 0) return null;
  const texto = dias === 0 ? "Es hoy" : dias === 1 ? "Falta 1 día" : `Faltan ${dias} días`;
  return (
    <>
      {" · "}
      <b>{texto}</b>
    </>
  );
}
