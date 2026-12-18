import Link from "next/link";
import { GenIcon } from "./landing/Badge";
import { Cromo } from "./landing/Cromo";
import { HybridMark } from "./HybridMark";
import { GenesGrid } from "./landing/GenesGrid";
import { HeroCylinder } from "./landing/HeroCylinder";
import { GateLock } from "./landing/GateLock";
import { Motion } from "./landing/Motion";
import { COPY, GEN, GEN_CAMINO, GENES, type Camino } from "./landing/data";
import { Logo } from "./Logo";
import { Footer } from "./Footer";
import { WaitlistForm } from "./WaitlistForm";

/** Párrafos que deben partirse en líneas concretas (cada elemento empieza en línea nueva). */
function Breaks({ lines }: { lines: readonly string[] }) {
  return lines.map((l, i) => (
    <span key={l}>
      {i > 0 && <br />}
      {l}
    </span>
  ));
}

/** Una línea de titular que sube al entrar en pantalla. Admite <em> para la palabra en cursiva. */
function Lines({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((l) => (
        <span key={l} className="line">
          <span dangerouslySetInnerHTML={{ __html: l }} />
        </span>
      ))}
    </>
  );
}

const Arrow = () => (
  <i aria-hidden="true" className="pill-ico">
    →
  </i>
);

/**
 * Landing de Gen Hybrid.
 * camino = null → portada: solo el hero. El resto de la landing no aparece hasta elegir camino
 * (cada camino tiene sus textos en /primera y /siguiente).
 */
export function Landing({ camino }: { camino: Camino | null }) {
  const c = COPY[camino ?? "primera"];
  const genPrincipal = GEN[GEN_CAMINO[camino ?? "primera"]];
  const inicio = GENES.findIndex((g) => g.k === genPrincipal.k);
  const portada = camino === null;

  return (
    <div className={portada ? "is-gate" : undefined}>
      <Motion />
      {portada && <GateLock />}
      <div className="field" aria-hidden="true" />
      <div className="glow" aria-hidden="true" />
      <div className="shards" aria-hidden="true">
        {(
          [
            ["fuego", "s1", 0.35],
            ["agua", "s2 blur", 0.6],
            ["tierra", "s3", 0.2],
            ["viento", "s4 blur", 0.9],
            ["agua", "s5", 0.5],
          ] as const
        ).map(([k, cls, d]) => (
          <span key={cls} className={`shard ${cls}`} data-d={d} style={{ color: GEN[k].texto }}>
            <GenIcon k={k} />
          </span>
        ))}
      </div>

      <header className="top-bar">
        <div className="wrap bar">
          <Logo />
          {!portada && (
            <>
              <nav className="menu mono" aria-label="Secciones">
                <a href="#como">Cómo funciona</a>
                <a href="#genes">Los genes</a>
                <a href="#unete">Únete</a>
              </nav>
              <a className="pill" href="#unete">
                Únete <Arrow />
              </a>
            </>
          )}
        </div>
      </header>

      <main id="top">
        {/* ================= HERO ================= */}
        <section className="hero">
          <HeroCylinder initial={inicio} />
          <div className="wrap hero-grid">
            <div className="hero-top">
              <h1 className="h-claim">
                La naturaleza
                <br />
                no elige.
                <br />
                Es <em className="h-hybrid">híbrida.</em>
              </h1>
              <p className="hero-meta mono">
                Lanzamiento · Dom 20.12
                <br />
                Acceso gratis · Lista de espera
              </p>
            </div>
            <div className="choose">
              {camino ? (
                <p className="mono path-now">
                  Tu camino: <b>{c.etiqueta}</b> · <Link href="/">Cambiar</Link>
                </p>
              ) : (
                <div className="gate-title">
                  <p className="choose-title">Elige tu camino</p>
                  <p className="mono">Para seguir, dinos si ya has competido</p>
                </div>
              )}
              <div className="paths">
                <Link className={`path${camino === "primera" ? " sel" : ""}`} href="/primera#manifiesto">
                  <b>
                    Mi primera
                    <br />
                    carrera
                  </b>
                  <small>
                    Nunca he competido <i className="radio" aria-hidden="true" />
                  </small>
                </Link>
                <Link className={`path${camino === "siguiente" ? " sel" : ""}`} href="/siguiente#manifiesto">
                  <b>
                    Mi siguiente
                    <br />
                    carrera
                  </b>
                  <small>
                    Ya he competido <i className="radio" aria-hidden="true" />
                  </small>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {!portada && (
          <>
            {/* ================= MANIFIESTO + CROMO DEL CAMINO ================= */}
            <section className="manifesto" id="manifiesto">
              {GENES.filter((g) => g.k !== genPrincipal.k).map((g, i) => (
                <div key={g.k} className={`drift d${i + 1}`} data-depth={[1.4, 0.8, 1.1][i]} aria-hidden="true">
                  <Cromo gen={g} tilt={false} sizes="170px" />
                </div>
              ))}
              <div className="wrap man-grid reveal">
                <div>
                  <span className="kick mono">00 — Tu camino: {c.etiqueta}</span>
                  <p className="sub sub-top">{c.antes}</p>
                  <h2 className="h2">
                    <Lines lines={c.hero} />
                  </h2>
                  <p className="lead rise">{c.heroTexto}</p>
                </div>
                <div className="man-cromo rise">
                  <Cromo gen={genPrincipal} sizes="(min-width: 900px) 320px, 70vw" />
                </div>
              </div>
            </section>

            {/* ================= GENES ================= */}
            <section id="genes">
              <div className="wrap">
                <div className="reveal">
                  <span className="kick mono">01 — Los cuatro genes</span>
                  <h2 className="h2">
                    <Lines lines={["Naces con uno.", "<em>El híbrido los</em>", "<em>enciende todos.</em>"]} />
                  </h2>
                </div>
                <GenesGrid />
              </div>
            </section>

            {/* ================= META ================= */}
            <section>
              <div className="wrap goal reveal">
                <div>
                  <span className="kick mono">02 — La meta</span>
                  <h2 className="h2">
                    <Lines lines={["Enciende", "los <em>4.</em>"]} />
                  </h2>
                  <p className="sub rise">
                    Y tendrás el <em>Gen H.</em>
                  </p>
                  <p className="lead rise">
                    <Breaks lines={c.meta} />
                  </p>
                </div>
                <div className="genh-wrap rise">
                  <Cromo gen={GEN.viento} genH />
                </div>
              </div>
            </section>

            {/* ================= PROBLEMA ================= */}
            <section className="problem">
              {/* Isotipos desenfocados que flotan despacio detrás del texto */}
              <div className="problem-marks" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span key={i} className={`pm pm${i}`}>
                    <HybridMark size={120} />
                  </span>
                ))}
              </div>
              <div className="wrap grid reveal">
                <div>
                  <span className="kick mono">03 — El problema</span>
                  <h2 className="h2">
                    <Lines lines={c.problemaTitulo} />
                  </h2>
                </div>
                <p className="lead rise">
                  <Breaks lines={c.problema} />
                </p>
              </div>
            </section>

            {/* ================= CÓMO FUNCIONA ================= */}
            <section id="como">
              <div className="wrap">
                <div className="reveal">
                  <span className="kick mono">04 — Cómo funciona</span>
                  <h2 className="h2">
                    <Lines lines={["Tres pasos.", "<em>Cero dudas.</em>"]} />
                  </h2>
                </div>
                <div className="steps">
                  {(["Origen", "La Forja", "Batalla"] as const).map((paso, i) => (
                    <article key={paso} className="step rise">
                      <span className="n" aria-hidden="true">
                        0{i + 1}
                      </span>
                      <span>
                        <span className="chip">{["2 min", "10 retos", "España"][i]}</span>
                      </span>
                      <div>
                        <h3>{paso}</h3>
                        <p>{c.pasos[i]}</p>
                      </div>
                    </article>
                  ))}
                </div>
                <p className="races mono">HYROX · DEKA · HYATLON · ATHX</p>
              </div>
            </section>

            {/* ================= LISTA DE ESPERA ================= */}
            <section id="unete">
              <div className="wrap">
                <div className="join reveal">
                  <div className="grid">
                    <div>
                      <span className="kick mono">05 — Lista de espera</span>
                      <h2 className="h2">
                        <Lines lines={["Sé de los", "primeros <em>en forjarte.</em>"]} />
                      </h2>
                    </div>
                    <div className="join-form">
                      <p className="lead">Lanzamos el domingo 20 de diciembre. Apúntate y te llega tu acceso gratis ese mismo día, con una recompensa por ser de los primeros.</p>
                      <WaitlistForm camino={camino} id="unete" />
                      <p className="note">App gratis en el lanzamiento: domingo 20 de diciembre.</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {!portada && <Footer />}
    </div>
  );
}
