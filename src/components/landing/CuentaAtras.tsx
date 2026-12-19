"use client";

import { useSyncExternalStore } from "react";

/**
 * Momento del lanzamiento: domingo 20 de diciembre a las 16:00 en España (hora de Madrid, UTC+1).
 * Para lanzar a otra hora basta con cambiar esta línea.
 */
const LANZAMIENTO = Date.parse("2026-12-20T16:00:00+01:00");
const DIA = 86_400;

/** Segundos que faltan (negativo si ya ha pasado). */
const segundos = () => Math.ceil((LANZAMIENTO - Date.now()) / 1000);

function suscribir(avisar: () => void) {
  const id = setInterval(avisar, 1000);
  return () => clearInterval(id);
}

/**
 * Cuenta atrás del lanzamiento: días, horas, minutos y segundos.
 * Se calcula en el navegador (en el servidor salen guiones, con el mismo tamaño, para que nada salte).
 * El día del lanzamiento dice «Es hoy»; después desaparece.
 */
export function CuentaAtras() {
  const s = useSyncExternalStore(suscribir, segundos, () => null);
  if (s !== null && s <= -DIA) return null;
  if (s !== null && s <= 0) return <p className="cuenta-hoy">¡Es hoy!</p>;

  const n = s === null ? null : [Math.floor(s / DIA), Math.floor((s % DIA) / 3600), Math.floor((s % 3600) / 60), s % 60];
  const unidades = [
    ["día", "días"],
    ["hora", "horas"],
    ["min", "min"],
    ["seg", "seg"],
  ];
  return (
    <div className="cuenta" role="timer" aria-label={n ? `Faltan ${n[0]} días, ${n[1]} horas y ${n[2]} minutos para el lanzamiento` : "Cuenta atrás del lanzamiento"}>
      {unidades.map(([uno, varios], i) => (
        <span key={varios} aria-hidden="true">
          <b>{n ? String(n[i]).padStart(2, "0") : "--"}</b>
          <small className="mono">{n?.[i] === 1 ? uno : varios}</small>
        </span>
      ))}
    </div>
  );
}
