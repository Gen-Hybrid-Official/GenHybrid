import Link from "next/link";
import { Logo } from "./Logo";
import { HybridMark } from "./HybridMark";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="grid">
          <Logo />
          <p>
            Gen Hybrid es un proyecto independiente y no está afiliado a HYROX, DEKA, ATHX ni HYATLON. Las marcas citadas
            pertenecen a sus dueños.
          </p>
          <div className="links">
            <a href="https://instagram.com/genhybrid.official">Instagram</a>
            <a href="mailto:genhybrid.official@gmail.com">genhybrid.official@gmail.com</a>
            <Link href="/privacidad">Privacidad</Link>
          </div>
        </div>
        <div className="big-logo" aria-hidden="true">
          GEN
          <HybridMark size={160} />
          <em>Hybrid</em>
        </div>
      </div>
    </footer>
  );
}
