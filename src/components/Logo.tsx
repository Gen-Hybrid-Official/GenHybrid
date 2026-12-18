import Link from "next/link";
import { HybridMark } from "./HybridMark";

/**
 * Logo de Gen Hybrid en sus tres versiones de marca:
 * - linea: GEN ⬡ Hybrid en una línea (cabecera).
 * - desplazado: GEN ⬡ arriba e Hybrid montado debajo, desplazado hacia la derecha (pie, piezas grandes).
 * - corto: G ⬡ H (espacios pequeños, móvil).
 */
export type LogoVariant = "linea" | "desplazado" | "corto";

export function LogoMark({ variant = "linea" }: { variant?: LogoVariant }) {
  if (variant === "corto") {
    return (
      <span className="lk lk-corto">
        <span className="lk-gen">G</span>
        <HybridMark />
        <em>H</em>
      </span>
    );
  }
  return (
    <span className={`lk lk-${variant}`}>
      <span className="lk-gen">GEN</span>
      <HybridMark />
      <em>Hybrid</em>
    </span>
  );
}

/** Logo de la cabecera: línea en pantallas anchas y versión corta en móvil. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`logo ${className}`} aria-label="Gen Hybrid, inicio">
      <span className="logo-wide">
        <LogoMark variant="linea" />
      </span>
      <span className="logo-short">
        <LogoMark variant="corto" />
      </span>
    </Link>
  );
}
