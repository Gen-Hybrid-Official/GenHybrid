import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = { title: "Gen Hybrid · Privacidad" };

export default function Privacidad() {
  return (
    <main>
      <div className="wrap nav">
        <Logo size={28} />
      </div>
      <section className="wrap" style={{ paddingTop: 48, paddingBottom: 72, maxWidth: 760, display: "flex", flexDirection: "column", gap: 18 }}>
        <h1 className="d" style={{ fontSize: "clamp(36px, 5vw, 56px)", lineHeight: 1.05 }}>Política de privacidad</h1>
        <p style={{ color: "var(--muted)" }}>
          Gen Hybrid es un proyecto independiente. Cuando te apuntas a la lista de espera guardamos tu email, si has
          aceptado recibir nuestros emails, el camino que elegiste (primera o siguiente carrera), la fecha y de dónde
          llegaste a la web.
        </p>
        <p style={{ color: "var(--muted)" }}>
          Usamos estos datos solo para avisarte del lanzamiento de Gen Hybrid y enviarte novedades del producto. No los
          vendemos ni los cedemos a terceros. Se guardan en Supabase, nuestro proveedor de base de datos.
        </p>
        <p style={{ color: "var(--muted)" }}>
          Puedes pedir que borremos tus datos o darte de baja cuando quieras escribiendo a{" "}
          <a href="mailto:genhybrid.official@gmail.com">genhybrid.official@gmail.com</a>.
        </p>
      </section>
      <Footer />
    </main>
  );
}
