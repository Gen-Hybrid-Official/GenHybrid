"use client";

import { Ready } from "@/components/app/AppShell";
import Link from "next/link";
import { useState } from "react";
import { HybridMark } from "@/components/HybridMark";
import { Badge, GenIcon } from "@/components/landing/Badge";
import { GEN, GENES } from "@/components/landing/data";
import { CromoUser } from "@/components/app/CromoUser";
import { Icon } from "@/components/app/Icon";
import { ShareSheet, StoryForja } from "@/components/app/Share";
import { Ejemplo, genStyle } from "@/components/app/ui";
import { DEMO, FDAYS, FGOAL, FTEMPLE, GENH_N, RANKS, SPECIAL, type GenKey, type RangoKey } from "@/lib/app/data";
import {
  corta, dkey, enCien, fdia, forjaAhora, hoy, mediaGenH, parseD, progreso, rango,
} from "@/lib/app/logic";
import { acciones, useApp, type Entreno } from "@/lib/app/store";
import { LogSheet } from "./LogSheet";

const WK = ["L", "M", "X", "J", "V", "S", "D"];

function Forja() {
  const s = useApp();
  const [log, setLog] = useState(false);
  const [share, setShare] = useState<null | string>(null);

  // Herramientas y cifras de ejemplo: solo en modo demo (NEXT_PUBLIC_DEMO=1) o con ?demo en la dirección, para el Demo Day
  const verDemo = DEMO || new URLSearchParams(location.search).has("demo");
  const f = forjaAhora(verDemo ? s.diaSimulado : null, hoy());
  const r = s.resultado;
  const p = progreso(r, s.entrenos);
  const { total: k, estado, forjado, genH, papel, niveles } = p;
  const rk = rango(k, f.idx);
  const R = RANKS[rk];
  const cur = fdia(f.idx);
  const ck = dkey(cur);
  const sp = SPECIAL[ck];
  const nextSp = Object.keys(SPECIAL).find((d) => d > ck);
  const hoyHecho = s.entrenos.some((e) => e.dia === ck);
  const dom: GenKey = s.resultado?.dominante ?? "viento";
  const mins = s.entrenos.reduce((a, e) => a + (parseInt(e.duracion) || 0), 0);
  const totalGenH = Math.round(GENH_N * mediaGenH(f.idx)) + s.entrenos.length;
  const dist: Record<RangoKey, number> = { incandescente: 23, yunque: 56, rescoldo: 34 };
  dist[rk]++;

  // Gen de cada día entrenado (el primer entreno del día) para pintar segmentos y calendario
  const porDia = new Map<string, GenKey>();
  [...s.entrenos].sort((a, b) => a.dia.localeCompare(b.dia)).forEach((e) => porDia.has(e.dia) || porDia.set(e.dia, e.gen));
  const segs = [...porDia.values()];

  const guardado = (nuevos: Pick<Entreno, "dia" | "gen">[]) => {
    setLog(false);
    const n = progreso(r, nuevos);
    if (!forjado && n.forjado) setShare(n.genH ? "¡Ya eres Gen H!" : "¡Forjado!");
    else if (k < FTEMPLE && n.total === FTEMPLE) setShare("¡Templado!");
    else if (n.hechos[dom] > p.hechos[dom]) setShare("Este es tu terreno. Lúcete.");
  };

  if (!r)
    return (
      <section className="a-head">
        <h1 className="a-h1">
          Primero, tu <em>origen</em>
        </h1>
        <p className="a-lead">Haz el test: con tu resultado repartimos los {FGOAL} retos entre tus cuatro genes.</p>
        <Link href="/app/origen" className="a-btn" style={{ marginTop: 20 }}>
          Hacer el test <Icon n="flecha" size={18} />
        </Link>
      </section>
    );

  return (
    <>
      {f.previa && (
        <p className="a-banner">
          <Icon n="reloj" size={18} /> La Forja empieza el 21 de diciembre. Tu primer entreno se registra desde ese día.
        </p>
      )}
      {f.sim && (
        <p className="a-banner">
          <Icon n="reloj" size={18} /> Modo demo: estás viendo el día {f.idx + 1} del reto.
        </p>
      )}

      <section className="a-hero" style={genStyle(genH || papel ? "viento" : dom)} aria-labelledby="h-forja">
        <div className="a-forja-top">
          {genH || papel ? <HybridMark size={84} /> : <Badge k={dom} color={GEN[dom].texto} />}
          <div>
            <p className="mono a-kick">La Forja · Reto de Reyes</p>
            <h1 id="h-forja" className="a-h1">
              {genH ? (
                <>
                  Gen <em>H</em>
                </>
              ) : papel ? (
                <>
                  Gen H <em>en forja</em>
                </>
              ) : (
                <>
                  {GEN[dom].nombre} <em>en forja</em>
                </>
              )}
            </h1>
          </div>
        </div>
        <div className="a-seg10" role="img" aria-label={`${Math.min(k, FGOAL)} de ${FGOAL} retos`}>
          {Array.from({ length: FGOAL }, (_, i) => (
            <i key={i} className={i < k ? "on" : ""} style={segs[i] ? genStyle(segs[i]) : undefined} />
          ))}
        </div>
        <div className="a-fstate">
          <span>
            <b>
              {Math.min(k, FGOAL)}/{FGOAL}
            </b>{" "}
            retos
          </span>
          <span className="st">{estado}</span>
        </div>
        {papel && (
          <p className="a-lead">
            Sobre el papel eres <em>Gen H</em>. Ahora demuéstralo: completa los {FGOAL} retos y te habrás forjado como Gen H de verdad.
          </p>
        )}
        <p className="a-note">
          Del 21 de diciembre al 6 de enero. Cuenta un reto al día; tu ritmo, {r?.ritmo ?? 3} por semana. Hay más para el gen que más lo
          necesita, y {GEN[dom].nombre} es para lucirte. Con {FTEMPLE} quedas templado; con {FGOAL}, forjado.
        </p>
        <div className="a-genct" aria-label="Nivel de cada gen y retos">
          {GENES.map((g) => (
            <div key={g.k} className={p.hechos[g.k] ? "on" : ""} style={genStyle(g.k)}>
              <GenIcon k={g.k} />
              <b>{enCien(niveles[g.k])}</b>
              {g.nombre}
              <span className="mono">
                {p.hechos[g.k]}/{p.retos[g.k]} {p.retos[g.k] === 1 ? "reto" : "retos"}
              </span>
            </div>
          ))}
        </div>
        <div className="a-row">
          <button type="button" className="a-btn" onClick={() => setLog(true)} disabled={f.previa}>
            {f.previa ? "Se abre el 21 de diciembre" : hoyHecho ? "Añadir otro entreno" : "Registrar entreno de hoy"}
          </button>
          <button type="button" className="a-btn ghost" onClick={() => setShare("")}>
            <Icon n="compartir" size={18} /> Compartir cómo voy
          </button>
        </div>
      </section>

      {forjado && (
        <section className="a-sec a-res" aria-labelledby="h-genh">
          <CromoUser gen={dom} genH={genH} niveles={niveles} foto={s.perfil.foto} alias={s.perfil.alias} />
          <div>
            <p className="mono a-kick">Meta alcanzada</p>
            <h2 id="h-genh" className="a-h1">
              Te has <em>forjado</em>
            </h2>
            <p className="a-lead">{genH ? "Naciste de un elemento y has encendido los cuatro. Ya eres Gen H: este cromo es tuyo." : "Has hecho los 10 retos. Mira cuánto ha crecido tu cromo."}</p>
          </div>
        </section>
      )}

      <div className="a-two">
        <div>
          <section className="a-sec" aria-labelledby="h-reto">
            {sp ? (
              <div className="a-card a-special">
                <p className="mono a-kick">Reto del día · {corta(cur)}</p>
                <h2 id="h-reto" className="a-h2">
                  {sp[0]}
                </h2>
                <p className="a-lead" style={{ marginTop: 0 }}>
                  {sp[1]}
                </p>
                <p className="a-note">Cuenta como reto del gen que más lo necesita.</p>
              </div>
            ) : (
              <div className="a-card">
                <p className="mono a-kick">Hoy · {corta(cur)}</p>
                <h2 id="h-reto" className="a-h2">
                  Elige tu <em>reto</em>
                </h2>
                <p className="a-lead" style={{ marginTop: 6 }}>
                  Haz un entreno de uno de los genes que te quedan. Próximo día especial:{" "}
                  {nextSp ? `${corta(parseD(nextSp))}, «${SPECIAL[nextSp][0]}».` : "ya los has visto todos."}
                </p>
              </div>
            )}
          </section>

          <section className="a-sec" aria-labelledby="h-rango">
            <div className="a-card">
              <p className="mono a-kick">Tu rango hoy</p>
              <h2 id="h-rango" className="a-h2">
                {R.n}
              </h2>
              <p className="a-lead" style={{ marginTop: 6 }}>
                {R.d}
              </p>
              <p className="a-note">
                Llevas {k} {k === 1 ? "reto" : "retos"}.
                {verDemo && <> La media de la Gen H va por {mediaGenH(f.idx).toFixed(1).replace(".", ",")}.</>}
              </p>
              <div className="a-ladder">
                {(["incandescente", "yunque", "rescoldo"] as RangoKey[]).map((x) => (
                  <div key={x} className={x === rk ? "me" : ""}>
                    {verDemo && <b>{dist[x]}</b>}
                    {RANKS[x].n}
                    {x === rk ? " (tú)" : ""}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {verDemo && (
          <section className="a-sec" aria-label="Contador de la Gen H">
            <div className="a-card band a-genhcount">
              <b>{totalGenH}</b>
              <span className="a-lead" style={{ margin: 0 }}>
                entrenos lleva la Gen H. Nadie compite: <em>sumamos</em>.
              </span>
            </div>
            <Ejemplo>Rangos y contador de la Gen H de ejemplo</Ejemplo>
          </section>
          )}
        </div>

        <div>
          <section className="a-sec" aria-labelledby="h-cal">
            <h2 id="h-cal" className="a-h2">
              Tus {FDAYS} <em>días</em>
            </h2>
            <div className="a-wk mono" aria-hidden="true">
              {WK.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <ol className="a-cal" style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {Array.from({ length: FDAYS }, (_, i) => {
                const d = fdia(i);
                const key = dkey(d);
                const g = porDia.get(key);
                const esp = !!SPECIAL[key];
                return (
                  <li
                    key={key}
                    className={`a-day${g ? " done" : ""}${i === f.idx ? " hoy" : ""}${i > f.idx ? " fut" : ""}`}
                    style={g ? genStyle(g) : undefined}
                    aria-label={`${corta(d)}${g ? `, entrenado, ${GEN[g].nombre}` : ""}${esp ? ", día especial" : ""}${i === f.idx ? ", hoy" : ""}`}
                  >
                    <b>{d.getDate()}</b>
                    <span className="mono">{corta(d).split(" ")[1]}</span>
                    {g && <GenIcon k={g} />}
                    {esp && <i className="sp" />}
                  </li>
                );
              })}
            </ol>
            <div className="a-legend" aria-hidden="true">
              <span>
                <i style={{ background: "#3a3d40" }} />
                Entrenado (color del gen)
              </span>
              <span>
                <i className="sp" />
                Día especial
              </span>
              <span>
                <i style={{ boxShadow: "inset 0 0 0 2px var(--lime)" }} />
                Hoy
              </span>
            </div>
            <div className="a-stats3">
              <div>
                <b>{s.entrenos.length}</b>entrenos
              </div>
              <div>
                <b>{mins}</b>minutos
              </div>
              <div>
                <b>{Math.max(0, FGOAL - k)}</b>
                {k >= FGOAL ? "¡hecho!" : "para forjarte"}
              </div>
            </div>
            {s.entrenos.length > 0 && (
              <ul className="a-log">
                {s.entrenos
                  .slice()
                  .reverse()
                  .slice(0, 5)
                  .map((e) => (
                    <li key={e.id} style={genStyle(e.gen)}>
                      <GenIcon k={e.gen} />
                      <span>
                        <b>{e.tipo}</b>
                        <span className="a-note" style={{ display: "block", margin: 0 }}>
                          {corta(parseD(e.dia))} · {e.duracion} · {e.sensacion} · {GEN[e.gen].nombre}
                          {e.foto ? " · con foto" : ""}
                        </span>
                      </span>
                    </li>
                  ))}
              </ul>
            )}
          </section>

          <section className="a-sec" aria-label="Email diario">
            <div className="a-soon">
              <Icon n="correo" size={18} />
              <span>
                <b>Muy pronto: tu email de cada día.</b> Sin notificaciones: te escribimos con el reto del día. Y si ya has entrenado, el
                email se autodestruye.
              </span>
            </div>
          </section>
        </div>
      </div>

      {verDemo && (
      <div className="a-demo">
        <p className="mono a-kick">Solo para la demo</p>
        <label className="a-field" style={{ marginTop: 0 }}>
          <span>Ver el reto como si fuera el día…</span>
          <select
            className="a-input"
            value={s.diaSimulado ?? ""}
            onChange={(e) => acciones.simularDia(e.target.value === "" ? null : Number(e.target.value))}
          >
            <option value="">Hoy (real)</option>
            {Array.from({ length: FDAYS }, (_, i) => (
              <option key={i} value={i}>
                Día {i + 1} · {corta(fdia(i))}
              </option>
            ))}
          </select>
        </label>
        <div className="a-row">
          <button type="button" className="a-btn ghost" onClick={() => acciones.borrarEntrenos()}>
            Borrar mis entrenos
          </button>
        </div>
      </div>
      )}

      <LogSheet open={log} onClose={() => setLog(false)} idx={f.idx} onSaved={guardado} />
      <ShareSheet
        open={share !== null}
        onClose={() => setShare(null)}
        texto={`Día ${f.idx + 1} de La Forja: llevo ${Math.min(k, FGOAL)} de ${FGOAL} retos. ${estado}. Gen Hybrid.`}
      >
        {share && <p className="a-h2" style={{ color: "var(--lime)", textAlign: "center" }}>{share}</p>}
        <StoryForja forjado={genH} dias={k} dia={f.idx + 1} gen={dom} rango={R.n} cuenta={p.hechos} />
      </ShareSheet>
    </>
  );
}

export default function Page() {
  return (
    <Ready cuenta="forja">
      <Forja />
    </Ready>
  );
}
