"use client";

import { Ready } from "@/components/app/AppShell";
import Link from "next/link";
import { GEN } from "@/components/landing/data";
import { HeroCylinder } from "@/components/landing/HeroCylinder";
import { CromoUser } from "@/components/app/CromoUser";
import { LinkCuenta, LinkTest } from "@/components/app/Cuenta";
import { FotoStock } from "@/components/app/FotoStock";
import { GenLeyenda, GenRing } from "@/components/app/GenRing";
import { Icon } from "@/components/app/Icon";
import { Instalar } from "@/components/app/Instalar";
import { RaceRow, genStyle } from "@/components/app/ui";
import { DEMO, FGOAL, RACES } from "@/lib/app/data";
import { diasHasta, forjaAhora, hoy, progreso } from "@/lib/app/logic";
import { useSesion } from "@/lib/app/auth";
import { acciones, useApp } from "@/lib/app/store";

function Inicio() {
  const s = useApp();
  const fuera = useSesion().estado !== "dentro";
  const r = s.resultado;
  const hoyD = hoy();
  const proximas = [...RACES].sort((a, b) => a.inicio.localeCompare(b.inicio)).slice(0, 3);
  const mia = RACES.filter((x) => s.estados[x.id] === "voy").sort((a, b) => a.inicio.localeCompare(b.inicio))[0];
  const p = progreso(r, s.entrenos);
  const dias = p.total;
  const enForja = s.enForja || s.entrenos.length > 0;
  const previa = forjaAhora(s.diaSimulado, hoyD).previa;
  const van = (id: string, n: number) => n + (s.estados[id] === "voy" ? 1 : 0);

  return (
    <>
      {r ? (
        <section className="a-hero a-dash" style={genStyle(r.dominante)} aria-labelledby="h-inicio">
          <p className="mono a-kick">{s.perfil.alias ? `Hola, ${s.perfil.alias}` : "Tu gen dominante"}</p>
          <h1 id="h-inicio" className="a-h1">
            {p.papel ? (
              <>
                Sobre el papel, <em>Gen H</em>
              </>
            ) : (
              <>
                Eres <span style={{ color: GEN[r.dominante].texto }}>{GEN[r.dominante].nombre}</span>
              </>
            )}
          </h1>
          <div className="a-dash-top">
            <CromoUser
              gen={r.dominante}
              niveles={p.niveles}
              foto={s.perfil.foto ?? GEN[r.dominante].img}
              fotoPos={s.perfil.foto ? undefined : GEN[r.dominante].pos}
              ejemplo={!s.perfil.foto}
              alias={s.perfil.alias}
              genH={p.genH || p.papel}
              etiqueta={p.papel ? "Por demostrar" : undefined}
              vivo
            />
            <GenRing niveles={p.niveles} />
          </div>
          <GenLeyenda niveles={p.niveles} base={r.niveles} />
          <div className="a-dash-forja">
            {enForja ? (
              <>
                <p className="mono a-kick">Tus retos en La Forja</p>
                <div className="a-fstate">
                  <span>
                    <b>
                      {Math.min(dias, FGOAL)}/{FGOAL}
                    </b>{" "}
                    retos
                  </span>
                  <span className="st">{p.estado}</span>
                </div>
                <div className="a-seg10" role="img" aria-label={`${Math.min(dias, FGOAL)} de ${FGOAL} retos en La Forja`}>
                  {Array.from({ length: FGOAL }, (_, i) => (
                    <i key={i} className={i < dias ? "on" : ""} />
                  ))}
                </div>
                {previa && dias === 0 && <p className="a-note">La Forja empieza el 21 de diciembre. Tu primer entreno te espera ahí.</p>}
              </>
            ) : (
              <p className="a-lead">
                Naciste de un elemento. Enciende los otros tres en <em>La Forja</em>: {FGOAL} retos, del 21 de diciembre al 6 de enero.
              </p>
            )}
            <div className="a-row">
              <Link href="/app/forja" className="a-btn" onClick={() => acciones.entrarForja()}>
                {enForja ? "Seguir en La Forja" : "Entrar en La Forja"} <Icon n="flecha" size={18} />
              </Link>
              <Link href="/app/origen/resultado" className="a-btn ghost">
                Ver mi origen
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <section className="hero a-land" aria-labelledby="h-inicio">
          <HeroCylinder flechas />
          <div className="hero-grid">
            <div className="hero-top">
              <h1 id="h-inicio">
                <span className="a-sub">Naciste de un elemento.</span>
                <span className="a-h1 xl">
                  Fórjate
                  <br />
                  híbrido.
                </span>
              </h1>
            </div>
            <div className="choose">
              <p className="a-lead a-lead-2">
                <span>En solo 2 minutos rellena el test.</span>
                <span>Descubre tu gen dominante y qué carrera encaja contigo.</span>
              </p>
              <LinkTest className="a-btn">
                Descubre tu gen <Icon n="flecha" size={18} />
              </LinkTest>
            </div>
          </div>
        </section>
      )}

      <div className="a-home">
        <div className="a-home-side">
          <section aria-labelledby="h-forja">
            <LinkCuenta motivo="forja" href="/app/forja" className="a-card link a-home-forja">
              <FotoStock foto="forja" sizes="(min-width: 900px) 40vw, 100vw" />
              <p className="mono a-kick">Del 21 de diciembre al 6 de enero</p>
              <h2 id="h-forja" className="a-h2">
                La Forja
              </h2>
              <p className="a-lead" style={{ marginTop: 6 }}>
                10 retos en 17 días para encender tus cuatro genes. Sin parar en seco y sin renunciar al turrón.
              </p>
              <p className="a-link" style={{ marginTop: 8 }}>
                {dias ? `${Math.min(dias, FGOAL)}/${FGOAL} · ${p.estado}` : "Entrar en La Forja"} <Icon n="flecha" size={18} />
              </p>
            </LinkCuenta>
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
              <RaceRow key={x.id} r={x} van={fuera || !DEMO ? undefined : van(x.id, x.van)} />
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
                ["origen", "Origen", "Test de 2 minutos. Sale tu gen dominante y cómo están los otros tres."],
                ["forja", "La Forja", "Del 21 de diciembre al 6 de enero. 10 retos para encender los cuatro genes."],
                ["batalla", "Batalla", "HYROX, HYATLON, DEKA y ATHX en un calendario, con gente que va a tu misma prueba."],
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
            <p className="a-lead">Pasaporte de carreras. Plan de entrenamiento con IA y Strava. Tu cromo en un parche. O sugerencias para construir la app a tu medida.</p>
          </div>
          <Link href="/app/proximamente" className="a-btn">
            Votar lo próximo
          </Link>
        </section>

        <Instalar />

        <p className="a-ayuda-link">
          <Link href="/app/ayuda" className="a-link">
            ¿Dudas? Preguntas frecuentes y cómo instalar la app
          </Link>
        </p>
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
