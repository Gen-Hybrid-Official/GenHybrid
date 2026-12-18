import Link from "next/link";

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <Link href="/" className="d" style={{ fontSize: size, textDecoration: "none", color: "var(--fg)" }}>
      GEN&nbsp;
      <span className="l">
        <b>HYBRID</b>
      </span>
    </Link>
  );
}
