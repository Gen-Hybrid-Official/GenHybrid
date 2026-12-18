import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`logo ${className}`} aria-label="Gen Hybrid, inicio">
      GEN <em>Hybrid</em>
    </Link>
  );
}
