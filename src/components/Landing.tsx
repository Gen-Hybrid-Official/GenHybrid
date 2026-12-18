import Link from "next/link";
import { Agua, Fuego, Tierra, Viento } from "./Icons";
import { Logo } from "./Logo";
import { Footer } from "./Footer";
import { WaitlistForm } from "./WaitlistForm";

type Camino = "primera" | "siguiente";

const COPY = {
  primera: {
    etiqueta: "primera carrera",
    titulo: (
      <>
        Naciste de un elemento.
        <br />
        Fórjate <span className="l">híbrido.</span>
      </>
    ),
    intro: (
      <>
        Descubre tu gen dominante y enciende los cuatro en el reto La Forja:
        <br />
        10 pruebas cortas a tu ritmo.
        <br />
        Llegarás a tu primera carrera híbrida sabiendo lo que haces.
      </>
    ),
    meta: (
      <>
        Naciste con un elemento.
        <br />
        Te forjaste híbrido.
        <br />
        Y lo llevas en tu cromo para enseñarlo antes de la carrera.
      </>
    ),
    problemaTitulo: (
      <>
        Quieres hacer tu primera carrera híbrida. Y no sabes <span className="l">por dónde empezar.</span>
      </>
    ),
    problema: (
      <>
        Estaciones, kilómetros y un reloj que no perdona. Pero no todas las carreras piden lo mismo: unas premian correr,
        otras la fuerza.
        <br />
        Los planes que hay están pensados para quien ya compite.
        <br />
        Gen Hybrid te dice qué carrera encaja contigo y cómo llegar a la primera.
      </>
    ),
    pasos: [
      <>
        Descubre tu gen dominante,
        <br />
        qué te toca entrenar y qué carrera encaja contigo.
      </>,
      <>
        10 retos cortos para encender
        <br />
        tus otros genes.
        <br />
        A tu ritmo,
        <br />
        sin obligarte a entrenar cada día.
      </>,
      <>
        Elige tu carrera en España
        <br />
        y llega en tu mejor versión,
        <br />
        preparado y con gente que va a la misma prueba.
      </>,
    ],
  },
  siguiente: {
    etiqueta: "siguiente carrera",
    titulo: (
      <>
        Ya sabes cruzar la meta. Ahora fórjate{" "}
        <span className="l" style={{ fontSize: "1.15em", textTransform: "uppercase" }}>
          híbrido.
        </span>
      </>
    ),
    intro: (
      <>
        Descubre tu gen dominante y el que te está costando tiempo en el reto La Forja:
        <br />
        10 sesiones para atacar tu punto débil. Llega a tu siguiente carrera a batir tu marca.
      </>
    ),
    meta: (
      <>
        Te forjaste híbrido.
        <br />
        En la línea de salida ya no serás el mismo.
        <br />
        Ahora tu marca tiene los días contados.
      </>
    ),
    problemaTitulo: (
      <>
        Ya has competido.
        <br />
        Y sabes dónde
        <br />
        <span className="l">se te escapó el tiempo.</span>
      </>
    ),
    problema: (
      <>
        Esa estación en la que te vaciaste.
        <br />
        Ese tramo en el que te adelantaron.
        <br />
        Entrenar más no lo arregla:
        <br />
        los planes genéricos no saben dónde pierdes tiempo.
        <br />
        Gen Hybrid lo encuentra y te pone a atacarlo.
      </>
    ),
    pasos: [
      <>
        Descubre tu gen dominante,
        <br />
        el que te frena y dónde pierdes tiempo.
      </>,
      <>
        10 retos para atacar tu punto débil.
        <br />
        Sin excusas,
        <br />
        hasta que deje de serlo.
      </>,
      <>
        Elige tu siguiente carrera
        <br />
        y sal a batir tu marca,
        <br />
        con gente que va a la misma prueba.
      </>,
    ],
  },
} as const;

const GENES = [
  { nombre: "Viento", verbo: "Corre", color: "var(--viento)", verboColor: "#B8BEC6", Icon: Viento, fuerte: "Velocidad y carrera.", texto: "Tramos cortos a varios km." },
  { nombre: "Agua", verbo: "Fluye", color: "var(--agua)", verboColor: "#6AA6F0", Icon: Agua, fuerte: "Cardio en máquina.", texto: "Ritmo, técnica y cabeza fría." },
  { nombre: "Tierra", verbo: "Sostiene", color: "var(--tierra)", verboColor: "#E07A4E", Icon: Tierra, fuerte: "Aguante y resistencia.", texto: "Seguir cuando llega la fatiga." },
  { nombre: "Fuego", verbo: "Arde", color: "var(--fuego)", verboColor: "#F26560", Icon: Fuego, fuerte: "Potencia y fuerza.", texto: "Empujar, arrastrar y cargar peso." },
];

function Cromo({ camino }: { camino: Camino }) {
  const esFuego = camino === "siguiente";
  const color = esFuego ? "var(--fuego)" : "var(--viento)";
  const Icon = esFuego ? Fuego : Viento;
  return (
    <div
      style={{
        width: "100%",
        maxWidth: 320,
        aspectRatio: "9 / 16",
        boxSizing: "border-box",
        alignSelf: "flex-start",
        background: "var(--card)",
        border: `2px solid ${color}`,
        borderRadius: 22,
        padding: 14,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
      role="img"
      aria-label={`Ejemplo de cromo con gen dominante ${esFuego ? "Fuego" : "Viento"}`}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 4px" }}>
        <p className="k" style={{ color }}>Tu cromo</p>
        <p className="d" style={{ fontSize: 18 }}>
          Gen <span className="l">Hybrid</span>
        </p>
      </div>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          borderRadius: 14,
          background: "#2A2D30",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: 0.9,
        }}
      >
        <Icon size={120} color={color} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12, padding: "0 4px 4px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <p style={{ fontSize: 13, color: "var(--muted)" }}>Gen dominante</p>
          <p className="d" style={{ fontSize: 48, lineHeight: 1, color }}>{esFuego ? "Fuego" : "Viento"}</p>
        </div>
        <Icon size={44} color={color} />
      </div>
    </div>
  );
}

export function Landing({ camino }: { camino: Camino }) {
  const c = COPY[camino];
  const h2 = { fontSize: "clamp(34px, 4.6vw, 56px)", lineHeight: 1.06 } as const;

  return (
    <main>
      <div className="wrap nav">
        <Logo size={28} />
        <nav className="navlinks" aria-label="Secciones">
          <a className="hide-s" href="#como">Cómo funciona</a>
          <a className="hide-s" href="#genes">Los genes</a>
          <a className="btn" href="#unete">Únete</a>
        </nav>
      </div>

      <div style={{ background: "#121314" }}>
        <div className="wrap" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4px 16px", minHeight: 52 }}>
          <p style={{ fontSize: 14, color: "var(--muted)" }}>
            Tu camino: <b style={{ color: "var(--fg)" }}>{c.etiqueta}</b>
          </p>
          <Link href="/" style={{ color: "var(--lima)", fontSize: 14, fontWeight: 500, minHeight: 44, display: "inline-flex", alignItems: "center" }}>
            Cambiar
          </Link>
        </div>
      </div>

      <section id="origen" className="wrap" style={{ paddingTop: "clamp(48px, 8vw, 112px)", paddingBottom: 40 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 26, maxWidth: 760 }}>
          <h1 className="d" style={{ fontSize: "clamp(46px, 7.4vw, 92px)", lineHeight: 1.02 }}>{c.titulo}</h1>
          <Cromo camino={camino} />
          <p style={{ fontSize: 19, color: "#D7D9DB", maxWidth: 540 }}>{c.intro}</p>
          <WaitlistForm camino={camino} id="origen" />
          <p className="k" style={{ color: "var(--muted)" }}>
            App gratis en el lanzamiento:
            <br />
            domingo 20 de diciembre
          </p>
        </div>
      </section>

      <section id="genes" className="wrap" style={{ paddingTop: 72, paddingBottom: 40, display: "flex", flexDirection: "column", gap: 36 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <p className="k">Los cuatro genes</p>
          <h2 className="d" style={h2}>
            Naces con uno.
            <br />
            <span className="l" style={{ fontSize: "1.4em", textTransform: "uppercase", lineHeight: 1.1 }}>El híbrido</span>
            <br />
            <span className="l">los enciende todos.</span>
          </h2>
        </div>
        <div className="g4">
          {GENES.map(({ nombre, verbo, color, verboColor, Icon, fuerte, texto }) => (
            <div key={nombre} className="card" style={{ padding: 24, gap: 10 }}>
              <Icon size={34} color={color} />
              <h3 className="d" style={{ fontSize: 30 }}>{nombre}</h3>
              <p className="k" style={{ color: verboColor }}>{verbo}</p>
              <p style={{ fontSize: 15, color: "var(--muted)" }}>
                <span style={{ color: "var(--fg)", fontWeight: 700 }}>{fuerte}</span>
                <br />
                {texto}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap" style={{ paddingTop: 112, paddingBottom: 72 }}>
        <div style={{ padding: "clamp(40px, 6vw, 72px) 0", display: "flex", flexDirection: "column", gap: 18, alignItems: "center", textAlign: "center" }}>
          <p className="k">La meta</p>
          <h2 className="d" style={{ fontSize: "clamp(40px, 6.4vw, 80px)", lineHeight: 1.02 }}>
            Enciende los cuatro
            <br />
            y tendrás el <span className="l" style={{ fontSize: "1.2em" }}>Gen H.</span>
          </h2>
          <p style={{ fontSize: 19, color: "var(--muted)", maxWidth: 620 }}>{c.meta}</p>
        </div>
      </section>

      <section className="wrap" style={{ paddingTop: 112, paddingBottom: 40, display: "flex", flexDirection: "column", gap: 20 }}>
        <p className="k">El problema</p>
        <h2 className="d" style={{ ...h2, maxWidth: 900 }}>{c.problemaTitulo}</h2>
        <p style={{ fontSize: 19, color: "var(--muted)", maxWidth: 825 }}>{c.problema}</p>
      </section>

      <section id="como" className="wrap" style={{ paddingTop: 72, paddingBottom: 40, display: "flex", flexDirection: "column", gap: 36 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <p className="k">Cómo funciona</p>
          <h2 className="d" style={h2}>
            Tres pasos. <span className="l">Cero dudas.</span>
          </h2>
        </div>
        <div className="g3">
          {["Origen", "La Forja", "Batalla"].map((paso, i) => (
            <div key={paso} className="card" style={{ padding: 28, gap: 12 }}>
              <p className="d" style={{ fontSize: 20, color: "var(--dim)" }}>0{i + 1}</p>
              <h3 className="d" style={{ fontSize: 34, lineHeight: 1.05 }}>{paso}</h3>
              <p style={{ color: "var(--muted)" }}>{c.pasos[i]}</p>
              {i === 2 && <p className="k">HYROX · DEKA · HYATLON · ATHX</p>}
            </div>
          ))}
        </div>
      </section>

      <section id="unete" className="wrap" style={{ paddingTop: 40, paddingBottom: 112 }}>
        <div style={{ background: "var(--card)", borderRadius: 24, padding: "clamp(28px, 5vw, 64px)", display: "flex", flexDirection: "column", gap: 22 }}>
          <p className="k">Lista de espera</p>
          <h2 className="d" style={{ fontSize: "clamp(36px, 5vw, 64px)", lineHeight: 1.04 }}>
            Sé de los primeros <span className="l">en forjarte.</span>
          </h2>
          <p style={{ fontSize: 19, color: "var(--muted)", maxWidth: 600 }}>
            Lanzamos el domingo 20 de diciembre.
            <br />
            Apúntate y te llega tu acceso gratis ese mismo día.
          </p>
          <WaitlistForm camino={camino} id="unete" />
        </div>
      </section>

      <Footer />
    </main>
  );
}
