import Link from "next/link";
import { HybridMark } from "./HybridMark";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`logo ${className}`} aria-label="Gen Hybrid, inicio">
      GEN
      <HybridMark />
      <em>Hybrid</em>
    </Link>
  );
}
