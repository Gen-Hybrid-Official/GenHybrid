"use client";

import { Ready } from "@/components/app/AppShell";
import Link from "next/link";
import { useState } from "react";
import { GEN } from "@/components/landing/data";
import { CromoUser } from "@/components/app/CromoUser";
import { Icon } from "@/components/app/Icon";
import { ShareSheet, StoryGen } from "@/components/app/Share";
import { GenBars, Pill, genStyle } from "@/components/app/ui";
import { FGOAL, GEN_RESULT } from "@/lib/app/data";
import { diasForjados, estadoForja, porQue, recomendar } from "@/lib/app/logic";
import { acciones, useApp } from "@/lib/app/store";

function Resultado() {
  const s = useApp();
  const [share, setShare] = useState(false);
  const r = s.resultado;

  if (!r)
    return (
      <section className="a-head">
        <h1 className="a-h1">
          Aún no tienes <em>gen</em>
        </h1>
        <p className="a-lead">Haz el test de Origen: 10 preguntas y menos de dos minutos.</p>
        <Link href="/app/origen" className="a-btn" style={{ marginTop: 20 }}>
          Empezar el test <Icon n="flecha" size={18} />
        </Link>
      </section>
    );

  const g = GEN[r.dominante];
  const info = GEN_RESULT[r.dominante];
  const recs = recomendar(r);
  const dias = diasForjados(s.entrenos);

  return (
    <>
      <section className="a-res a-head" style={genStyle(r.dominante)} aria-labelledby="h-res">
        <CromoUser gen={r.dominante} niveles={r.niveles} foto={s.perfil.foto} alias={s.perfil.alias} />
        <div>
          <p className="mono a-kick">Tu gen dominante</p>
          <h1 id="h-res" className="a-h1">
            Eres {g.nombre}
          </h1>
          <p className="mono rol">{info.rol}</p>
          <p className="a-lead">{info.desc}</p>
          <p className="a-lead">
            {info.enciende} Enciende los cuatro y serás <em>Gen H</em>: {FGOAL} entrenos en La Forja, con los cuatro tocados, antes de Reyes.
          </p>
          <div className="a-row">
            {s.intro !== null && (
              <Link href="/app/bienvenida" className="a-btn">
                Seguir <Icon n="flecha" size={18} />
              </Link>
            )}
            <Link href="/app/forja" className={`a-btn ${s.intro !== null ? "ghost" : ""}`} onClick={() => acciones.entrarForja()}>
              {dias ? `La Forja · ${estadoForja(s.entrenos)}` : "Entrar en La Forja"} <Icon n="flecha" size={18} />
            </Link>
            <button type="button" className="a-btn ghost" onClick={() => setShare(true)}>
              <Icon n="compartir" size={18} /> Compartir mi gen
            </button>
          </div>
        </div>
      </section>

      <div className="a-two">
        <section className="a-sec" aria-labelledby="h-genes">
          <h2 id="h-genes" className="a-h2">
            Tus cuatro <em>genes</em>
          </h2>
          <div className="a-card">
            <GenBars niveles={r.niveles} />
          </div>
          <p className="a-note">Así saliste del test. Cada entreno de La Forja hace crecer un gen: lo verás en Inicio y en tu cromo.</p>
          <p className="a-note">Es una orientación para elegir carrera, no una evaluación médica. Si tienes dudas sobre tu salud, consulta a un profesional.</p>
        </section>

        <section className="a-sec" aria-labelledby="h-recs">
          <h2 id="h-recs" className="a-h2">
            Batallas <em>para ti</em>
          </h2>
          <p className="a-lead" style={{ marginTop: 0, marginBottom: 14 }}>
            {r.nivel === "principiante"
              ? "Para empezar, sobre todo DEKA y HYATLON. Y una HYROX para cuando te veas."
              : "Tienes base: HYROX, y alguna DEKA y HYATLON para variar."}
          </p>
          <div className="a-grid">
            {recs.map((x) => (
              <Link key={x.id} href={`/app/batalla/${x.id}`} className="a-card link a-rec">
                <span className="top">
                  <span className="a-h3">{x.nombre}</span>
                  <span className="mono dim">{x.marca}</span>
                </span>
                <span className="mono dim">{x.fechas}</span>
                <span className="meta">
                  {porQue(x, r).map((t) => (
                    <Pill key={t.t} tone={t.aviso ? "aviso" : "lima"}>
                      {t.t}
                    </Pill>
                  ))}
                </span>
              </Link>
            ))}
          </div>
          <Link href="/app/origen" className="a-btn ghost full" style={{ marginTop: 12 }}>
            Repetir el test
          </Link>
        </section>
      </div>

      <ShareSheet open={share} onClose={() => setShare(false)} texto={`Soy ${g.nombre} en Gen Hybrid. Naciste de un elemento: ¿cuál es el tuyo?`}>
        <StoryGen gen={r.dominante} />
      </ShareSheet>
    </>
  );
}

export default function Page() {
  return (
    <Ready cuenta="origen">
      <Resultado />
    </Ready>
  );
}
