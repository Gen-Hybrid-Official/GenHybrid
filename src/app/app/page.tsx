"use client";

import { Ready } from "@/components/app/AppShell";
import Link from "next/link";
import { Badge, GenIcon } from "@/components/landing/Badge";
import { GEN, GENES } from "@/components/landing/data";
import { HeroFondo } from "@/components/app/HeroFondo";
import { Icon } from "@/components/app/Icon";
import { GenBars, RaceRow, genStyle } from "@/components/app/ui";
import { FGOAL, RACES } from "@/lib/app/data";
import { diasForjados, diasHasta, estadoForja, hoy } from "@/lib/app/logic";
import { useApp } from "@/lib/app/store";

function Inicio() {
  const s = useApp();
  const r = s.resultado;
  const hoyD = hoy();
  const proximas = [...RACES].sort((a, b) => a.inicio.localeCompare(b.inicio)).slice(0, 3);
  const mia = RACES.filter((x) => s.estados[x.id] === "voy").sort((a, b) => a.inicio.localeCompare(b.inicio))[0];
  const dias = diasForjados(s.entrenos);
  const van = (id: string, n: number) => n + (s.estados[id] === "voy" ? 1 : 0);

  return (
    <>
      {r ? (
        <section className="a-hero photo" style={genStyle(r.dominante)} aria-labelledby="h-inicio">
          <HeroFondo gen={r.dominante} />
          <div className="a-forja-top">
            <Badge k={r.dominante} color={GEN[r.dominante].texto} />
            <div>
              <p className="mono a-kick">{s.perfil.alias ? `Hola, ${s.perfil.alias}` : "Tu gen dominante"}</p>
              <h1 id="h-inicio" className="a-h1" style={{ color: GEN[r.dominante].texto }}>
                {GEN[r.dominante].nombre}
              </h1>
            </div>
          </div>
          <p className="a-lead">
            Naciste de un elemento. Ahora toca <em>encender</em> los otros tres.
          </p>
          <div className="a-sec" style={{ marginTop: 22 }}>
            <GenBars niveles={r.niveles} compact />
          </div>
          <div className="a-row">
            <Link href="/app/forja" className="a-btn">
              Entrar en La Forja <Icon n="flecha" size={18} />
            </Link>
            <Link href="/app/origen/resultado" className="a-btn ghost">
              Ver mi origen
            </Link>
          </div>
        </section>
      ) : (
        <section className="a-hero photo" aria-labelledby="h-inicio">
          <HeroFondo />
          <p className="mono a-kick">Gen Hybrid</p>
          <h1 id="h-inicio">
            <span className="a-sub">Naciste de un elemento.</span>
            <span className="a-h1 xl">Fórjate híbrido.</span>
          </h1>
          <p className="a-lead">2 minutos, 10 preguntas y sin registro. Descubre tu gen dominante y qué carrera encaja contigo.</p>
          <div className="a-home-genes" aria-hidden="true">
            {GENES.map((g) => (
              <span key={g.k} style={genStyle(g.k)}>
                <GenIcon k={g.k} />
              </span>
            ))}
          </div>
          <div className="a-row">
            <Link href="/app/origen" className="a-btn">
              Descubre tu gen <Icon n="flecha" size={18} />
            </Link>
          </div>
        </section>
      )}

      <div className="a-home">
        <div className="a-home-side">
          <section aria-labelledby="h-forja">
            <Link href="/app/forja" className="a-card link a-special a-home-forja">
              <p className="mono a-kick">Del 21 de diciembre al 6 de enero</p>
              <h2 id="h-forja" className="a-h2">
                La Forja
              </h2>
              <p className="a-lead" style={{ marginTop: 6 }}>
                10 entrenos en 17 días para encender tus cuatro genes. Sin parar en seco y sin renunciar al turrón.
              </p>
              <p className="a-link" style={{ marginTop: 8 }}>
                {dias ? `${Math.min(dias, FGOAL)}/${FGOAL} · ${estadoForja(dias)}` : "Entrar en La Forja"} <Icon n="flecha" size={18} />
              </p>
            </Link>
          </section>

          {mia && (
            <section aria-labelledby="h-mia">
              <Link href={`/app/batalla/${mia.id}`} className="a-card link">
                <p className="mono a-kick">Tu próxima batalla</p>
                <h2 id="h-mia" className="a-h2">
                  {mia.nombre}
                </h2>
                <div className="a-count" style={{ marginTop: 8 }}>
                  <b>{diasHasta(mia.inicio, hoyD)}</b>
                  <span className="a-h3">días</span>
                </div>
              </Link>
            </section>
          )}
        </div>

        <section className="a-home-races" aria-labelledby="h-prox">
          <div className="a-home-head">
            <h2 id="h-prox" className="a-h2">
              Próximas <em>batallas</em>
            </h2>
            <Link href="/app/batalla" className="a-link">
              Ver el calendario <Icon n="flecha" size={18} />
            </Link>
          </div>
          <div className="a-grid">
            {proximas.map((x) => (
              <RaceRow key={x.id} r={x} van={van(x.id, x.van)} />
            ))}
          </div>
        </section>

        <section className="a-home-how" aria-labelledby="h-como">
          <h2 id="h-como" className="a-h2">
            Cómo <em>funciona</em>
          </h2>
          <ol className="a-steps">
            {(
              [
                ["origen", "Origen", "10 preguntas, sin registro. Sale tu gen dominante y cómo están los otros tres."],
                ["forja", "La Forja", "Del 21 de diciembre a Reyes: 10 entrenos para encender los cuatro genes."],
                ["batalla", "Batalla", "HYROX, DEKA y HYATLON en un calendario, con gente que va a tu misma prueba."],
              ] as const
            ).map(([i, t, d]) => (
              <li key={t} className="a-step">
                <span className="n">
                  <Icon n={i} size={22} />
                </span>
                <div>
                  <h3 className="a-h3">{t}</h3>
                  <p>{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="a-home-vote" aria-labelledby="h-voto">
          <div>
            <h2 id="h-voto" className="a-h2">
              Tú decides <em>lo próximo</em>
            </h2>
            <p className="a-lead">Pasaporte de carreras, plan con Strava, ligas por ciudad… Vota lo que quieres que construyamos.</p>
          </div>
          <Link href="/app/proximamente" className="a-btn ink">
            Votar lo próximo
          </Link>
        </section>
      </div>
    </>
  );
}

export default function Page() {
  return (
    <Ready>
      <Inicio />
    </Ready>
  );
}
