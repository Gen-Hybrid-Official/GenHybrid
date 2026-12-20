/** Iconos de trazo de la webapp (24×24, 1,75 de trazo). Nunca emoji. */
const P = {
  inicio: <path d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z" />,
  origen: (
    <>
      <path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  // Martillo inclinado (elegido por Sergio y Sofía): la llama se confundía con el gen Fuego
  forja: (
    <g transform="rotate(-40 12 12) translate(1.2 1.2) scale(.9)">
      <path d="M4.5 3h15L21 4.5v5L19.5 11h-15L3 9.5v-5z" />
      <path d="M8.5 3v8M15.5 3v8" />
      <path d="M10.8 11v8.2M13.2 11v8.2" />
      <path d="M10 19.2h4l-.5 1.8h-3z" />
    </g>
  ),
  batalla: <path d="M5.5 21V4M5.5 4.5h11.5l-2.2 4 2.2 4H5.5" />,
  perfil: (
    <>
      <circle cx="12" cy="8.5" r="3.8" />
      <path d="M4.5 20.5c1.2-4.6 13.8-4.6 15 0" />
    </>
  ),
  flecha: <path d="M5 12h14M13 6l6 6-6 6" />,
  atras: <path d="M15 5l-7 7 7 7" />,
  compartir: <path d="M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12.5V20h14v-7.5" />,
  check: <path d="M5 12.5 10 17.5 19 7" />,
  cerrar: <path d="M6 6l12 12M18 6 6 18" />,
  camara: (
    <>
      <path d="M4 8h3.2L9 5.5h6L16.8 8H20v11H4z" />
      <circle cx="12" cy="13.3" r="3.4" />
    </>
  ),
  correo: <path d="M3.5 6h17v12h-17zM3.5 6.5 12 13l8.5-6.5" />,
  reloj: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
  candado: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </>
  ),
  voto: <path d="M12 4v16M4 12h16" />,
  campana: <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0" />,
  rayo: <path d="M13 3 5.5 13.5H12L11 21l7.5-10.5H12z" />,
  usuarios: (
    <>
      <circle cx="9" cy="8.5" r="3.3" />
      <path d="M3 19.5c.9-4 11.1-4 12 0M15.5 5.6a3.3 3.3 0 0 1 0 6.1M17.5 14.6c1.8.6 3.1 2.2 3.5 4.9" />
    </>
  ),
};

export type IconName = keyof typeof P;

export function Icon({ n, size = 22, className = "" }: { n: IconName; size?: number; className?: string }) {
  return (
    <svg
      className={`a-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {P[n]}
    </svg>
  );
}
