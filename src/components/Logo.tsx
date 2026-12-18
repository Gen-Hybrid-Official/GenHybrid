import Link from "next/link";
import { HybridMark } from "./HybridMark";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`logo ${className}`} aria-label="Gen Hybrid, inicio">
      <HybridMark size={34} compact />
      <span>
        GEN <em>Hybrid</em>
      </span>
    </Link>
  );
}
