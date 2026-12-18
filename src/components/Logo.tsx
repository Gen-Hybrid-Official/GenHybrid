import Link from "next/link";
import { HybridMark } from "./HybridMark";

/**
 * Logo de Gen Hybrid en sus tres versiones de marca:
 * «HYBRID» va en Martian Mono ancha y regular, a la altura de las mayúsculas de GEN.
 * - linea: GEN ⬡ hybrid en una línea (cabecera).
 * - desplazado: GEN ⬡ arriba e hybrid debajo, arrancando a mitad de GEN (pie, piezas grandes).
 * - corto: G ⬡ h (espacios pequeños, móvil).
 */
export type LogoVariant = "linea" | "desplazado" | "corto";

export function LogoMark({ variant = "linea" }: { variant?: LogoVariant }) {
  if (variant === "corto") {
    return (
      <span className="lk lk-corto">
        <span className="lk-gen">G</span>
        <HybridMark />
        <em>h</em>
      </span>
    );
  }
  return (
    <span className={`lk lk-${variant}`}>
      <span className="lk-gen">GEN</span>
      <HybridMark />
      <em>hybrid</em>
    </span>
  );
}

/** Logo de la cabecera: siempre completo (GEN ⬡ HYBRID), también en móvil. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`logo ${className}`} aria-label="Gen Hybrid, inicio">
      <LogoMark variant="linea" />
    </Link>
  );
}
