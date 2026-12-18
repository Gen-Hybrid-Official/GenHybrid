import Link from "next/link";

export function Footer() {
  return (
    <footer>
      <div
        className="wrap"
        style={{
          paddingTop: 32,
          paddingBottom: 40,
          display: "flex",
          flexWrap: "wrap",
          gap: "16px 32px",
          justifyContent: "space-between",
          fontSize: 13,
          color: "var(--dim)",
        }}
      >
        <p className="d" style={{ fontSize: 32, color: "var(--fg)", letterSpacing: "-0.32px" }}>
          GEN <span className="l">HYBRID</span>
        </p>
        <p style={{ maxWidth: 640, fontSize: 12 }}>
          Gen Hybrid es un proyecto independiente y no está afiliado a HYROX, DEKA, ATHX ni HYATLON.
          <br />
          Las marcas citadas pertenecen a sus dueños.
        </p>
        <p>
          <a href="https://instagram.com/genhybrid.official">@genhybrid.official</a> ·{" "}
          <a href="mailto:genhybrid.official@gmail.com">genhybrid.official@gmail.com</a> ·{" "}
          <Link href="/privacidad">Privacidad</Link>
        </p>
      </div>
    </footer>
  );
}
