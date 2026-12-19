import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = { title: "Gen Hybrid · Privacidad" };

export default function Privacidad() {
  return (
    <>
      <header className="top-bar">
        <div className="wrap bar">
          <Logo />
        </div>
      </header>
      <main className="wrap legal">
        <h1 className="h2">
          Política de <em>privacidad</em>
        </h1>
        <p>
          Gen Hybrid es un proyecto independiente. Cuando te apuntas a la lista de espera guardamos tu email, si has
          aceptado recibir nuestros emails, el camino que elegiste (primera o siguiente carrera), la fecha y de dónde
          llegaste a la web.
        </p>
        <p>
          Usamos estos datos solo para avisarte del lanzamiento de Gen Hybrid y enviarte novedades del producto. No los
          vendemos ni los cedemos a terceros. Se guardan en Supabase, nuestro proveedor de base de datos.
        </p>
        <p>
          Si creas una cuenta en la app, guardamos en Supabase tu email y tu contraseña cifrada, para que puedas entrar. Tu
          test, tus entrenos, tu perfil y tu foto se quedan, por ahora, en tu navegador.
        </p>
        <p>
          Puedes pedir que borremos tus datos o darte de baja cuando quieras escribiendo a{" "}
          <a href="mailto:genhybrid.official@gmail.com">genhybrid.official@gmail.com</a>.
        </p>
      </main>
      <Footer />
    </>
  );
}
