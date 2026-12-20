"use client";

import { RegistrarSW } from "./Instalar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { HybridMark } from "@/components/HybridMark";
import { pedirCuenta, useSesion, type Motivo } from "@/lib/app/auth";
import { useApp, usePendiente, useReady } from "@/lib/app/store";
import { CuentaSheet, SinCuenta } from "./Cuenta";
import { Icon, type IconName } from "./Icon";

const TABS: { href: string; t: string; i: IconName; /** Sin cuenta, pide registro en vez de navegar */ pide?: Motivo }[] = [
  { href: "/app", t: "Inicio", i: "inicio" },
  { href: "/app/origen", t: "Origen", i: "origen" },
  { href: "/app/forja", t: "La Forja", i: "forja", pide: "forja" },
  { href: "/app/batalla", t: "Batalla", i: "batalla" },
  { href: "/app/perfil", t: "Perfil", i: "perfil" },
];

function activa(path: string, href: string) {
  if (href === "/app") return path === "/app";
  if (href === "/app/perfil") return path.startsWith("/app/perfil") || path.startsWith("/app/proximamente");
  return path.startsWith(href);
}

function Tabs({ className, label }: { className: string; label: string }) {
  const path = usePathname();
  const { resultado } = useApp();
  const pendiente = usePendiente();
  const { estado } = useSesion();
  return (
    <nav className={className} aria-label={label}>
      {TABS.map((t) => {
        const on = activa(path, t.href);
        // Con el test hecho, Origen lleva a tu resultado
        const href = t.href === "/app/origen" && (resultado || pendiente) ? "/app/origen/resultado" : t.href;
        return (
          <Link
            key={t.href}
            href={href}
            aria-current={on ? "page" : undefined}
            onClick={(e) => {
              if (!t.pide || estado !== "fuera") return;
              e.preventDefault();
              pedirCuenta({ motivo: t.pide, destino: href, modo: "crear" });
            }}
          >
            <Icon n={t.i} />
            <span>{t.t}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/** Mientras no hay navegador (prerender e hidratación), la ruta activa no se conoce: tabs sin marcar. */
function TabsFallback({ className }: { className: string }) {
  return (
    <nav className={className} aria-label="Navegación principal">
      {TABS.map((t) => (
        <Link key={t.href} href={t.href}>
          <Icon n={t.i} />
          <span>{t.t}</span>
        </Link>
      ))}
    </nav>
  );
}

/**
 * Las pantallas leen localStorage y la fecha: solo se pintan en el navegador.
 * Va dentro de cada página (no en el layout) para que Next pueda validar la navegación instantánea.
 * Con `cuenta`, quien no ha entrado ve la invitación a registrarse en lugar de la pantalla.
 */
export function Ready({ children, cuenta }: { children: ReactNode; cuenta?: "perfil" | "forja" }) {
  const ready = useReady();
  const { estado } = useSesion();
  if (!ready || estado === "cargando")
    return (
      <div className="a-loading" role="status">
        <span className="mono">Encendiendo…</span>
      </div>
    );
  if (cuenta && estado === "fuera") return <SinCuenta motivo={cuenta} destino={`/app/${cuenta}`} />;
  return <>{children}</>;
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="ax">
      <a href="#contenido" className="a-skip">
        Saltar al contenido
      </a>
      <header className="a-top">
        <div className="a-top-in">
          <Link href="/app" className="a-logo" aria-label="Gen Hybrid, inicio de la app">
            <HybridMark size={28} />
          </Link>
          <Suspense fallback={<TabsFallback className="a-nav" />}>
            <Tabs className="a-nav" label="Navegación principal" />
          </Suspense>
          <Link href="/app/proximamente" className="a-top-link">
            <Icon n="rayo" size={18} />
            <span>Próximamente</span>
          </Link>
        </div>
      </header>
      <main id="contenido" className="a-main">
        {children}
      </main>
      <Suspense fallback={<TabsFallback className="a-tabs" />}>
        <Tabs className="a-tabs" label="Navegación inferior" />
      </Suspense>
      <CuentaSheet />
      <RegistrarSW />
    </div>
  );
}
