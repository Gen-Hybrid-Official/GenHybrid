"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Icon } from "./Icon";

/**
 * Instalar la webapp en la pantalla de inicio (PWA).
 * - Android y Chrome de ordenador: botón que abre el aviso de instalación del navegador.
 * - iPhone y iPad: Safari no tiene ese aviso, así que se explica el camino (Compartir → Añadir a pantalla de inicio).
 * - Ya instalada (se abre a pantalla completa): no se enseña nada.
 */
type AvisoInstalar = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

let aviso: AvisoInstalar | null = null;
const oyentes = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    aviso = e as AvisoInstalar;
    oyentes.forEach((l) => l());
  });
  window.addEventListener("appinstalled", () => {
    aviso = null;
    oyentes.forEach((l) => l());
  });
}
const useAviso = () =>
  useSyncExternalStore(
    (l) => {
      oyentes.add(l);
      return () => oyentes.delete(l);
    },
    () => aviso,
    () => null,
  );

/** Registra el service worker una vez (lo necesita Android para instalar y, más adelante, las notificaciones). */
export function RegistrarSW() {
  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}

type Plataforma = "instalada" | "ios" | "otra";
const nada = () => () => {};
function plataforma(): Plataforma {
  const nav = navigator as Navigator & { standalone?: boolean };
  if (window.matchMedia("(display-mode: standalone)").matches || nav.standalone) return "instalada";
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return ios ? "ios" : "otra";
}

/** `soloBoton`: solo cuando el navegador permite instalar con un botón (en la página de ayuda ya están los pasos). */
export function Instalar({ soloBoton = false }: { soloBoton?: boolean }) {
  const a = useAviso();
  // Solo en el navegador, después de hidratar
  const p = useSyncExternalStore<Plataforma | null>(nada, plataforma, () => null);
  if (!p || p === "instalada" || (soloBoton && !a)) return null;

  const instalar = async () => {
    if (!a) return;
    await a.prompt();
    await a.userChoice.catch(() => null);
    aviso = null;
    oyentes.forEach((l) => l());
  };

  return (
    <section className="a-instalar" aria-labelledby="h-instalar">
      <div>
        <h2 id="h-instalar" className="a-h2">
          Llévate Gen Hybrid <em>en el móvil</em>
        </h2>
        {a ? (
          <p className="a-lead">Instálala en tu pantalla de inicio: se abre a pantalla completa, como una app.</p>
        ) : p === "ios" ? (
          <ol className="a-pasos">
            <li>
              Pulsa <b>Compartir</b> <Icon n="compartir" size={16} /> en la barra del navegador.
            </li>
            <li>
              Elige <b>Añadir a pantalla de inicio</b>.
            </li>
            <li>Ábrela desde el icono: pantalla completa, como una app.</li>
          </ol>
        ) : soloBoton ? (
          <p className="a-lead">Tu navegador permite instalarla con un toque.</p>
        ) : (
          <p className="a-lead">
            En el menú del navegador, elige <b>Instalar app</b> o <b>Añadir a pantalla de inicio</b>. Se abre a pantalla completa, como una app.
          </p>
        )}
      </div>
      {a && (
        <button type="button" className="a-btn" onClick={instalar}>
          Instalar la app
        </button>
      )}
    </section>
  );
}

/** Versión corta para la última pantalla de la bienvenida: cómo dejar la app en la pantalla de inicio. */
export function InstalarBreve() {
  const a = useAviso();
  const p = useSyncExternalStore<Plataforma | null>(nada, plataforma, () => null);
  if (!p || p === "instalada") return null;
  const instalar = async () => {
    if (!a) return;
    await a.prompt();
    await a.userChoice.catch(() => null);
    aviso = null;
    oyentes.forEach((l) => l());
  };
  return (
    <div className="a-instalar-breve">
      <p className="a-h3">Ten Gen Hybrid a un toque</p>
      {a ? (
        <button type="button" className="a-btn ghost" onClick={instalar}>
          Instalar la app
        </button>
      ) : p === "ios" ? (
        <ul>
          <li>
            <b>Safari</b>: pulsa <b>Compartir</b> <Icon n="compartir" size={14} /> abajo y elige <b>Añadir a pantalla de inicio</b>.
          </li>
          <li>
            <b>Chrome</b>: pulsa <b>Compartir</b> <Icon n="compartir" size={14} /> arriba, junto a la dirección, y elige <b>Añadir a pantalla de inicio</b>.
          </li>
        </ul>
      ) : (
        <ul>
          <li>
            <b>Chrome</b>: en el menú <b>⋮</b>, elige <b>Instalar app</b> o <b>Añadir a pantalla de inicio</b>.
          </li>
          <li>
            <b>Safari en Mac</b>: menú <b>Archivo</b> → <b>Añadir al Dock</b>.
          </li>
        </ul>
      )}
    </div>
  );
}
