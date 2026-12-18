import Link from "next/link";
import { Agua, Fuego, Flecha, Tierra, Viento } from "@/components/Icons";
import { Logo } from "@/components/Logo";

const ELEMENTOS = [
  { nombre: "Viento", Icon: Viento, color: "var(--viento)" },
  { nombre: "Agua", Icon: Agua, color: "var(--agua)" },
  { nombre: "Tierra", Icon: Tierra, color: "var(--tierra)" },
  { nombre: "Fuego", Icon: Fuego, color: "var(--fuego)" },
];

export default function Home() {
  return (
    <main style={{ minHeight: "100svh", display: "flex", flexDirection: "column" }}>
      <div className="wrap nav" style={{ width: "100%" }}>
        <Logo size={28} />
      </div>
      <div
        className="wrap"
        style={{
          width: "100%",
          flex: 1,
          paddingTop: "clamp(12px, 5vw, 88px)",
          paddingBottom: "clamp(24px, 5vw, 88px)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: "clamp(20px, 3vw, 44px)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 920 }}>
          <h1 className="d" style={{ lineHeight: 1.04 }}>
            <span style={{ fontSize: "clamp(30px, 5vw, 72px)" }}>La naturaleza no elige.</span>
            <br />
            <span className="l" style={{ fontSize: "clamp(40px, 6.6vw, 96px)" }}>Es HYBRIDA.</span>
          </h1>
          <p style={{ fontSize: "clamp(16px, 1.4vw, 19px)", color: "var(--muted)", maxWidth: 680 }}>
            Ninguna de estas fuerzas gana sola.
            <br />
            Juntas lo mueven todo.
          </p>
        </div>
        <div className="els">
          {ELEMENTOS.map(({ nombre, Icon, color }) => (
            <div key={nombre} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Icon size={28} color={color} />
              <p className="d" style={{ fontSize: "clamp(18px, 2.2vw, 32px)", lineHeight: 1 }}>{nombre}</p>
            </div>
          ))}
        </div>
        <p className="d" style={{ fontSize: "clamp(27px, 3.8vw, 54px)", lineHeight: 1.1, maxWidth: 900 }}>
          Un deportista híbrido es igual:
          <br />
          <span className="l">las cuatro fuerzas en un solo cuerpo.</span>
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 520 }}>
          <p className="k" style={{ color: "var(--muted)", fontSize: 15, textAlign: "center" }}>¿Cuál es tu experiencia?</p>
          <div className="pick">
            <Link href="/primera">
              <span className="pt d">
                Mi primera
                <br />
                carrera
              </span>
              <span className="pb">
                <span>Nunca he competido</span>
                <Flecha size={18} color="var(--lima)" />
              </span>
            </Link>
            <Link href="/siguiente">
              <span className="pt d">
                Mi siguiente
                <br />
                carrera
              </span>
              <span className="pb">
                <span>Ya he competido</span>
                <Flecha size={18} color="var(--lima)" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
