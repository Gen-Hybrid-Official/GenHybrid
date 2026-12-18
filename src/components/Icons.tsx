type IconProps = { size?: number; color: string };

function Svg({ size = 28, color, d }: IconProps & { d: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export const Viento = (p: IconProps) => (
  <Svg {...p} d="M3 9h12a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7" />
);
export const Agua = (p: IconProps) => (
  <Svg
    {...p}
    d="M2 10c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0M2 16c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0"
  />
);
export const Tierra = (p: IconProps) => <Svg {...p} d="M2 20L9 8l4 6 3-4 6 10z" />;
export const Fuego = (p: IconProps) => (
  <Svg
    {...p}
    d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3-1-3 0-5 0-7z"
  />
);
export const Flecha = (p: IconProps) => <Svg {...p} d="M5 12h14M13 6l6 6-6 6" />;
