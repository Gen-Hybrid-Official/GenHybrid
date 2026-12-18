"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Movimiento de toda la landing, sin pintar nada:
 * scroll suave (Lenis), entradas al hacer scroll, inclinación + holo de los cromos,
 * cromos a la deriva del manifiesto, fragmentos flotantes y rejilla de puntos.
 */
export function Motion() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduce ? null : new Lenis({ autoRaf: true, lerp: 0.085, anchors: { offset: -40 } });

    // entradas
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.18 },
    );
    document.querySelectorAll(".reveal, .rise").forEach((el) => io.observe(el));

    // inclinación + holo de cromos
    const onPointer = (e: PointerEvent) => {
      if (reduce || e.pointerType !== "mouse") return;
      const c = (e.target as Element | null)?.closest?.<HTMLElement>("[data-tilt]");
      if (!c) return;
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--ry", `${(x - 0.5) * 18}deg`);
      c.style.setProperty("--rx", `${(0.5 - y) * 18}deg`);
      c.style.setProperty("--gx", `${x * 100}%`);
      c.style.setProperty("--gy", `${y * 100}%`);
      c.style.setProperty("--hx", `${x * 100}%`);
      c.style.setProperty("--hy", `${y * 100}%`);
    };
    const onOut = (e: PointerEvent) => {
      const c = (e.target as Element | null)?.closest?.<HTMLElement>("[data-tilt]");
      if (c && !c.contains(e.relatedTarget as Node | null)) {
        c.style.setProperty("--rx", "0deg");
        c.style.setProperty("--ry", "0deg");
      }
    };
    document.addEventListener("pointermove", onPointer);
    document.addEventListener("pointerout", onOut);

    // Móvil: el mismo giro al deslizar el dedo sobre el cromo (sin bloquear el scroll)
    let touched: HTMLElement | null = null;
    const onTouch = (e: TouchEvent) => {
      if (reduce) return;
      const t = e.touches[0];
      const c = (e.target as Element | null)?.closest?.<HTMLElement>("[data-tilt]");
      if (!t || !c) return;
      touched = c;
      const r = c.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (t.clientX - r.left) / r.width));
      const y = Math.min(1, Math.max(0, (t.clientY - r.top) / r.height));
      c.style.setProperty("--ry", `${(x - 0.5) * 24}deg`);
      c.style.setProperty("--rx", `${(0.5 - y) * 24}deg`);
      c.style.setProperty("--gx", `${x * 100}%`);
      c.style.setProperty("--gy", `${y * 100}%`);
      c.style.setProperty("--hx", `${x * 100}%`);
      c.style.setProperty("--hy", `${y * 100}%`);
    };
    const onTouchEnd = () => {
      touched = null;
      onScroll();
    };
    document.addEventListener("touchstart", onTouch, { passive: true });
    document.addEventListener("touchmove", onTouch, { passive: true });
    document.addEventListener("touchend", onTouchEnd, { passive: true });

    // parallax de scroll
    const field = document.querySelector<HTMLElement>(".field");
    const shards = [...document.querySelectorAll<HTMLElement>(".shard")];
    const drifts = [...document.querySelectorAll<HTMLElement>(".drift")];
    const man = document.getElementById("manifiesto");
    // En pantallas táctiles no hay ratón: el brillo holográfico de los cromos se mueve con el scroll
    const touch = window.matchMedia("(hover: none)").matches;
    const cromos = touch ? [...document.querySelectorAll<HTMLElement>(".cromo")] : [];
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      field?.style.setProperty("--fy", `${(y * 0.25) % 56}px`);
      if (reduce) return;
      shards.forEach((s) => {
        const d = Number(s.dataset.d);
        s.style.transform = `translate3d(0,${-y * d}px,0) rotate(${y * d * 0.04}deg)`;
      });
      cromos.forEach((c) => {
        if (c === touched) return;
        const r = c.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        const p = Math.min(1, Math.max(0, (r.top + r.height / 2) / window.innerHeight));
        c.style.setProperty("--hx", `${15 + p * 70}%`);
        c.style.setProperty("--hy", `${p * 100}%`);
        // y gira solo al hacer scroll, como cuando el ratón pasa por encima en el ordenador
        if (c.hasAttribute("data-tilt")) {
          c.style.setProperty("--rx", `${(p - 0.5) * 22}deg`);
          c.style.setProperty("--ry", `${Math.sin(p * Math.PI * 2) * 14}deg`);
          c.style.setProperty("--gx", `${15 + p * 70}%`);
          c.style.setProperty("--gy", `${p * 100}%`);
        }
      });
      if (man) {
        const r = man.getBoundingClientRect();
        const p = (window.innerHeight - r.top) / (window.innerHeight + r.height);
        drifts.forEach((el, i) => {
          const k = Number(el.dataset.depth);
          el.style.transform = `translate3d(0,${(0.5 - p) * 260 * k}px,0) rotateX(${(p - 0.5) * 50}deg) rotateY(${(i % 2 ? -1 : 1) * (p * 80 - 20)}deg) rotateZ(${(i % 2 ? 8 : -8) * k}deg)`;
        });
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();

    return () => {
      lenis?.destroy();
      io.disconnect();
      document.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("touchstart", onTouch);
      document.removeEventListener("touchmove", onTouch);
      document.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return null;
}
