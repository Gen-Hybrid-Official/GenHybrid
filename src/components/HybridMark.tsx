/**
 * Icono de Gen Hybrid: un cristal hexagonal (el contorno del cubo y del icosaedro de las insignias)
 * al que llega una arista de cada elemento — Viento, Agua, Tierra y Fuego — hasta la H del centro.
 * Es el híbrido de las cuatro insignias.
 */
export function HybridMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      className={`hybrid-mark ${className}`}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="50,6 88,28 88,72 50,94 12,72 12,28" stroke="#F5F5F2" strokeWidth="6" />
      <path d="M12 28L35 37" stroke="#B8BEC6" strokeWidth="6" />
      <path d="M88 28L65 37" stroke="#4A90EA" strokeWidth="6" />
      <path d="M88 72L65 63" stroke="#D06A3E" strokeWidth="6" />
      <path d="M12 72L35 63" stroke="#EF4A44" strokeWidth="6" />
      <path d="M35 30V70M65 30V70M35 50H65" stroke="#C8F03C" strokeWidth="10" />
    </svg>
  );
}
