"use client";

import Link from "next/link";
import { useState } from "react";
import { GenIcon } from "@/components/landing/Badge";
import { GEN, STATS } from "@/components/landing/data";
import { CromoUser } from "@/components/app/CromoUser";
import { Icon } from "@/components/app/Icon";
import { ShareSheet, StoryCarrera } from "@/components/app/Share";
import { Chips, Ejemplo, Pill, Sheet, genStyle } from "@/components/app/ui";
import { FRENOS, PEOPLE, RACES, SEEKS, type Busca, type Persona } from "@/lib/app/data";
import { diasHasta, hoy } from "@/lib/app/logic";
import { pedirCuenta, useSesion } from "@/lib/app/auth";
import { acciones, useApp, type EstadoCarrera } from "@/lib/app/store";

const ESTADOS: [EstadoCarrera, string][] = [
  ["voy", "Voy"],
  ["gustaria", "Me gustaría"],
  ["dudas", "Tengo dudas"],
];

/** Niveles de ejemplo de una persona de la sala (barras del cromo de la landing). */
const muestra = (g: Persona["gen"]) => {
  const [viento, agua, tierra, fuego] = STATS[g].map((v) => (v * 3) / 100);
  return { viento, agua, tierra, fuego };
};

/** Gente de ejemplo en la sala de cada carrera. */
function gente(id: string): Persona[] {
  const i = RACES.findIndex((r) => r.id === id);
  return [0, 1, 2, 3, 4, 5].map((k) => PEOPLE[(i * 2 + k) % PEOPLE.length]);
}

/** Sala sin cuenta: siluetas difuminadas. No lleva datos de nadie, así que no hay nada que destapar. */
function SalaCerrada() {
  return (
    <div className="a-cerrada">
      <ul className="a-people" aria-hidden="true">
        {(["viento", "fuego", "agua", "tierra"] as const).map((g) => (
          <li key={g} className="a-person" style={genStyle(g)}>
            <span className="av">
              <GenIcon k={g} />
            </span>
            <div>
              <p className="nm">Gen Hybrid</p>
              <p className="ps">Regístrate para verlo</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="a-cerrada-cta">
        <Icon n="candado" size={24} />
        <p className="a-h3">¿Quién va contigo?</p>
        <p className="a-lead">Regístrate para ver la sala: quién se apunta, de dónde sale y qué busca.</p>
        <button type="button" className="a-btn" onClick={() => pedirCuenta({ motivo: "batalla", modo: "crear" })}>
          Crear mi cuenta
        </button>
        <button type="button" className="a-link" onClick={() => pedirCuenta({ motivo: "batalla", modo: "entrar" })}>
          Ya tengo cuenta
        </button>
      </div>
    </div>
  );
}

export function CarreraView({ id }: { id: string }) {
  const s = useApp();
  const fuera = useSesion().estado !== "dentro";
  const r = RACES.find((x) => x.id === id)!;
  const [busca, setBusca] = useState<"Todas" | Busca>("Todas");
  const [share, setShare] = useState(false);
  const [ver, setVer] = useState<Persona | null>(null);
  const st = s.estados[id];
  const d = diasHasta(r.inicio, hoy());
  const van = r.van + (st === "voy" ? 1 : 0);
  const sala = gente(id);
  // En la demo, la primera persona de la sala ya aceptó tu contacto
  const aceptada = sala[0].id;
  const lista = sala.filter((p) => busca === "Todas" || p.busca.includes(busca));
  const gen = s.resultado?.dominante ?? "viento";

  return (
    <>
      <Link href="/app/batalla" className="a-link">
        <Icon n="atras" size={18} /> Batalla
      </Link>
      <section className="a-hero" aria-labelledby="h-car">
        <p className="mono a-kick">{r.marca}</p>
        <h1 id="h-car" className="a-h1">
          {r.nombre}
        </h1>
        <p className="a-lead">
          <Icon n="pin" size={16} /> {r.lugar ? `${r.lugar}, ${r.ciudad}` : r.ciudad} · {r.fechas}
        </p>
        <div className="a-row" style={{ gap: 6 }}>
          <Pill tone="lima">Faltan {d} días</Pill>
          {r.aviso && <Pill tone="aviso">{r.aviso}</Pill>}
          {r.provisional && <Pill tone="aviso">Fecha provisional</Pill>}
        </div>
        <a href={r.web} className="a-link" target="_blank" rel="noopener noreferrer" style={{ marginTop: 14 }}>
          Web oficial e inscripción <Icon n="flecha" size={18} />
        </a>
      </section>

      <div className="a-two">
        <div className="a-stick">
          <section className="a-sec" aria-labelledby="h-estado">
            {!fuera && (
              <div className="a-count" style={{ marginTop: 0 }}>
                <b>{van}</b>
                <span className="a-h3">de la Gen H van</span>
              </div>
            )}
            <h2 id="h-estado" className="mono a-kick" style={{ marginTop: 18 }}>
              ¿Y tú?
            </h2>
            <div className="a-states" role="group" aria-label="Tu estado en esta carrera">
              {ESTADOS.map(([k, t]) => (
                <button key={k} type="button" className="a-chip" aria-pressed={st === k} onClick={() => (fuera ? pedirCuenta({ motivo: "batalla", modo: "crear" }) : acciones.marcarCarrera(id, k))}>
                  {t}
                </button>
              ))}
            </div>
            {st && (
              <p className="a-note a-ok" role="status">
                <Icon n="check" size={16} /> Guardado.{" "}
                {st === "voy" ? "La verás en Inicio con su cuenta atrás y en tu perfil." : "La verás en tu perfil."} Púlsalo otra vez para quitarlo.
              </p>
            )}
            {st === "dudas" && (
              <div className="a-card band" style={{ marginTop: 12 }}>
                <p className="a-h3" style={{ marginBottom: 12 }}>
                  ¿Qué te frena?
                </p>
                <Chips label="¿Qué te frena?" options={FRENOS} value={s.frenos[id]} onChange={(f) => acciones.marcarFreno(id, f)} />
                {s.frenos[id] === "Compañía" && <p className="a-note">Mira la sala: hay gente buscando pareja y compañía de viaje.</p>}
                {s.frenos[id] === "Preparación" && (
                  <p className="a-note">
                    Para eso está <Link href="/app/forja">La Forja</Link>: 10 retos y llegas con los cuatro genes encendidos.
                  </p>
                )}
              </div>
            )}
            <button type="button" className="a-btn ink full" style={{ marginTop: 16 }} onClick={() => setShare(true)}>
              <Icon n="compartir" size={18} /> ¿Quién se viene?
            </button>
          </section>
        </div>

        <section className="a-sec" aria-labelledby="h-sala">
          <h2 id="h-sala" className="a-h2">
            La <em>sala</em>
          </h2>
          <p className="a-lead" style={{ marginTop: 0, marginBottom: 14 }}>
            <span className="a-2l">Quién va, desde dónde y qué busca.</span>
            <span className="a-2l">El contacto se abre solo si los dos aceptáis.</span>
          </p>
          {fuera ? (
            <SalaCerrada />
          ) : (
            <>
          <Chips label="Filtrar por lo que buscan" options={["Todas", ...SEEKS] as const} value={busca} onChange={setBusca} />
          <ul className="a-people" style={{ listStyle: "none", padding: 0 }}>
            {lista.length ? (
              lista.map((p) => {
                const pedida = s.solicitudes[`${id}:${p.id}`];
                const ok = p.id === aceptada;
                return (
                  <li key={p.id} className="a-person" style={genStyle(p.gen)}>
                    <span className="av">
                      <GenIcon k={p.gen} />
                    </span>
                    <div>
                      <button type="button" className="nm a-plain" onClick={() => setVer(p)}>
                        {p.alias}
                      </button>
                      <p className="ps" style={{ margin: 0 }}>
                        <b>{GEN[p.gen].nombre}</b> · sale de {p.ciudad}
                      </p>
                      <div className="tags">
                        {p.busca.map((b) => (
                          <Pill key={b}>{b}</Pill>
                        ))}
                      </div>
                    </div>
                    <div className="act">
                      {ok ? (
                        <span>
                          <Icon n="check" size={14} /> Contacto aceptado: <span className="ig">@ejemplo.{p.alias.split(" ")[0].toLowerCase()}</span>
                        </span>
                      ) : (
                        <>
                          <span>
                            <Icon n="candado" size={14} /> {pedida ? "Esperando su respuesta" : "Aún no os conocéis"}
                          </span>
                          <button type="button" className="a-btn ghost" disabled={!!pedida} onClick={() => acciones.solicitar(id, p.id)}>
                            {pedida ? "Pendiente" : "Solicitar contacto"}
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                );
              })
            ) : (
              <li className="a-lead">Nadie busca eso todavía en esta carrera. Sé el primero.</li>
            )}
          </ul>
          <Ejemplo>Personas y contactos de ejemplo</Ejemplo>
            </>
          )}
        </section>
      </div>

      <ShareSheet open={share} onClose={() => setShare(false)} texto={`Voy a ${r.nombre} (${r.fechas}). ¿Quién de la Gen H se viene?`}>
        <StoryCarrera r={r} gen={gen} />
      </ShareSheet>
      <Sheet open={!!ver} onClose={() => setVer(null)} title={ver?.alias ?? ""}>
        {ver && (
          <div className="a-perfil-cromo" style={{ marginTop: 12 }}>
            <CromoUser gen={ver.gen} niveles={muestra(ver.gen)} alias={ver.alias} etiqueta={`Sale de ${ver.ciudad}`} />
          </div>
        )}
      </Sheet>
    </>
  );
}
