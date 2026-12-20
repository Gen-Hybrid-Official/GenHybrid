"use client";

import { Ready } from "@/components/app/AppShell";
import Link from "next/link";
import { useState, type ChangeEvent } from "react";
import { GenIcon } from "@/components/landing/Badge";
import { GEN, GENES } from "@/components/landing/data";
import { CromoUser } from "@/components/app/CromoUser";
import { Icon } from "@/components/app/Icon";
import { PosterCromo, ShareSheet, StoryGen, textoGen } from "@/components/app/Share";
import { GenBars, Pill, genStyle } from "@/components/app/ui";
import { FGOAL, GEN_RESULT } from "@/lib/app/data";
import { enHoras, esGenH, objetivo, progreso, recomendar } from "@/lib/app/logic";
import { pedirCuenta } from "@/lib/app/auth";
import { acciones, useApp, usePendiente, type Resultado as Res } from "@/lib/app/store";
import { reducir } from "@/lib/app/foto";

/** Test hecho sin cuenta: dice el gen y guarda el resto tras el registro. */
function Cerrado({ r }: { r: Res }) {
  const g = GEN[r.dominante];
  const pedir = (modo: "crear" | "entrar") => pedirCuenta({ motivo: "origen", destino: "/app/origen/resultado", modo });
  return (
    <section className="a-res a-head" style={genStyle(r.dominante)} aria-labelledby="h-res">
      <div className="a-cerrado">
        <div aria-hidden="true">
          <CromoUser gen={r.dominante} niveles={r.niveles} />
        </div>
        <span className="a-cerrado-k">
          <Icon n="candado" size={26} />
        </span>
      </div>
      <div>
        <p className="mono a-kick">{esGenH(r.niveles) ? "Tu resultado" : "Tu gen dominante"}</p>
        <h1 id="h-res" className="a-h1">
          {esGenH(r.niveles) ? (
            <>
              Eres <em>Gen H</em>
            </>
          ) : (
            <>Eres {g.nombre}</>
          )}
        </h1>
        <p className="a-lead">{esGenH(r.niveles) ? "Los cuatro genes encendidos. Ahora toca demostrarlo en La Forja." : GEN_RESULT[r.dominante].desc}</p>
        <p className="a-lead">
          <b>Tu cromo ya está listo.</b> Crea tu cuenta gratis para abrirlo y compartirlo, con tus cuatro genes, tu plan en La Forja y tu
          carrera ideal. Si sales sin registrarte, tendrás que repetir el test.
        </p>
        <div className="a-row">
          <button type="button" className="a-btn" onClick={() => pedir("crear")}>
            Abrir mi cromo <Icon n="flecha" size={18} />
          </button>
          <button type="button" className="a-btn ghost" onClick={() => pedir("entrar")}>
            Ya tengo cuenta
          </button>
        </div>
      </div>
    </section>
  );
}

/** Antes de enseñar el cromo por primera vez: pide el nombre y la foto para que salga contigo y se pueda compartir. */
function PedirFoto({ r, alias: inicial }: { r: Res; alias?: string }) {
  const g = GEN[r.dominante];
  const [error, setError] = useState("");
  // El nombre sale en el cromo: se pide aquí porque al registrarse solo hay correo y contraseña
  const [alias, setAlias] = useState(inicial ?? "");
  // La foto se queda aquí hasta que también haya nombre: el cromo no se enseña antes
  const [foto, setFoto] = useState<string>();
  const nombre = alias.trim();
  const onFoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      setError("");
      setFoto(await reducir(f));
    } catch {
      setError("No hemos podido leer esa foto. Prueba con otra.");
    }
  };
  const verCromo = () => {
    if (!nombre || !foto) return;
    acciones.guardarPerfil({ alias: nombre, foto });
  };
  const sinFoto = () => {
    if (!nombre) return;
    acciones.guardarPerfil({ alias: nombre });
    acciones.fotoPedida();
  };
  const falta = !nombre && !foto ? "Pon tu nombre y sube tu foto para ver tu cromo." : !nombre ? "Ahora pon tu nombre para ver tu cromo." : !foto ? "Ahora sube tu foto para ver tu cromo." : "¡Listo! Ya puedes ver tu cromo.";
  return (
    <section className="a-res a-head a-fotopaso" style={genStyle(r.dominante)} aria-labelledby="h-foto">
      <div className={`a-cromo-hueco ${foto ? "con-foto" : ""}`} aria-hidden="true">
        {foto ? (
          // eslint-disable-next-line @next/next/no-img-element -- vista previa local (data URL) de la foto elegida
          <img src={foto} alt="" />
        ) : (
          <Icon n="camara" size={44} />
        )}
      </div>
      <div>
        <p className="mono a-kick">Tu cromo de {esGenH(r.niveles) ? "Gen H" : g.nombre} está listo</p>
        <h1 id="h-foto" className="a-h1">
          Ponle <em>tu nombre</em> y tu cara
        </h1>
        <p className="a-lead">Tu nombre y una foto tuya entrenando: tu cromo sale contigo, listo para compartir.</p>
        <label className="a-field">
          <span>Nombre de tu cromo</span>
          <input className="a-input" value={alias} onChange={(e) => setAlias(e.target.value)} placeholder="Tu nombre o apodo" maxLength={24} autoComplete="nickname" />
        </label>
        <div className="a-row">
          <label className={`a-file a-btn ${foto ? "ghost" : ""}`}>
            <Icon n="camara" size={18} /> {foto ? "Cambiar foto" : "Subir mi foto"}
            <input type="file" accept="image/*" onChange={onFoto} />
          </label>
          {foto && (
            <button type="button" className="a-btn" onClick={verCromo} disabled={!nombre}>
              Ver mi cromo <Icon n="flecha" size={18} />
            </button>
          )}
        </div>
        <p className="a-note" role="status">
          {error || falta}
        </p>
        {!foto && (
          <button type="button" className="a-link" onClick={sinFoto} disabled={!nombre}>
            Seguir sin foto
          </button>
        )}
      </div>
    </section>
  );
}

function Resultado() {
  const s = useApp();
  const pendiente = usePendiente();
  const [share, setShare] = useState(false);
  const r = s.resultado;

  if (!r && pendiente) return <Cerrado r={pendiente} />;
  if (!r)
    return (
      <section className="a-head">
        <h1 className="a-h1">
          Aún no tienes <em>gen</em>
        </h1>
        <p className="a-lead">Haz el test de Origen: son 2 minutos.</p>
        <Link href="/app/origen" className="a-btn" style={{ marginTop: 20 }}>
          Empezar el test <Icon n="flecha" size={18} />
        </Link>
      </section>
    );

  if (s.pedirFoto && !s.perfil.foto) return <PedirFoto r={r} alias={s.perfil.alias} />;

  const g = GEN[r.dominante];
  const info = GEN_RESULT[r.dominante];
  const p = progreso(r, s.entrenos);
  const [mejor, ...otras] = recomendar(r);
  const alternativas = otras.filter((x) => x.prueba.marca !== mejor.prueba.marca).filter((x, i, l) => l.findIndex((y) => y.prueba.marca === x.prueba.marca) === i);

  return (
    <>
      <section className="a-res a-head" style={genStyle(r.dominante)} aria-labelledby="h-res">
        <div className="a-res-cromo">
          <CromoUser gen={r.dominante} niveles={r.niveles} foto={s.perfil.foto} alias={s.perfil.alias} genH={p.papel || p.genH} etiqueta={p.papel ? "Cuatro genes" : undefined} vivo />
          {/* Justo bajo el cromo: es el momento de compartirlo */}
          <button type="button" className="a-btn" onClick={() => setShare(true)}>
            <Icon n="compartir" size={18} /> Compartir mi cromo
          </button>
        </div>
        <div>
          <p className="mono a-kick">{p.papel ? "Tu resultado" : "Tu gen dominante"}</p>
          <h1 id="h-res" className="a-h1">
            {p.papel ? (
              <>
                Eres <em>Gen H</em>
              </>
            ) : (
              <>Eres {g.nombre}</>
            )}
          </h1>
          {/* Con los cuatro genes encendidos no hay un gen que describir: el «dominante» sería solo el desempate */}
          {!esGenH(r.niveles) && (
            <>
              <p className="mono rol">{info.rol}</p>
              <p className="a-lead">{info.desc}</p>
            </>
          )}
          {esGenH(r.niveles) ? (
            <p className="a-lead">
              Los cuatro genes encendidos. Ahora toca <em>demostrarlo</em> en La Forja: {FGOAL} retos antes de Reyes.
            </p>
          ) : (
            <p className="a-lead">
              {info.enciende} Enciende los cuatro y serás <em>Gen H</em>: {FGOAL} retos en La Forja, antes de Reyes.
            </p>
          )}
          <div className="a-row">
            {s.intro !== null && (
              <Link href="/app/bienvenida" className="a-btn">
                Seguir <Icon n="flecha" size={18} />
              </Link>
            )}
            <Link href="/app/forja" className={`a-btn ${s.intro !== null ? "ghost" : ""}`} onClick={() => acciones.entrarForja()}>
              {p.total ? `La Forja · ${p.estado}` : "Empezar La Forja"} <Icon n="flecha" size={18} />
            </Link>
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
          <p className="a-note">Así saliste del test. Cada reto de La Forja hace crecer un gen: lo verás en Inicio y en tu cromo.</p>
          <p className="a-note">Es una orientación para elegir carrera, no una evaluación médica. Si tienes dudas sobre tu salud, consulta a un profesional.</p>
        </section>

        <section className="a-sec" aria-labelledby="h-reparto">
          <h2 id="h-reparto" className="a-h2">
            Tu plan en <em>La Forja</em>
          </h2>
          <p className="a-lead" style={{ marginTop: 0, marginBottom: 14 }}>
            {FGOAL} retos: más para <b>{GEN[r.debil].nombre}</b>, que es donde más tienes que ganar. Ritmo para ti: {r.ritmo} por semana.
          </p>
          <div className="a-genct">
            {GENES.map((x) => (
              <div key={x.k} className={p.retos[x.k] ? "on" : ""} style={genStyle(x.k)}>
                <GenIcon k={x.k} />
                <b>{p.retos[x.k]}</b>
                {x.nombre}
                <span className="mono">{p.retos[x.k] === 1 ? "reto" : "retos"}</span>
              </div>
            ))}
          </div>
          <p className="a-note">
            {GEN[r.dominante].nombre} es tu terreno: ese reto es para lucirte y compartirlo.
          </p>

          <h2 id="h-recs" className="a-h2 a-sep">
            {r.formato === "siguiente" && mejor.prueba.marca === r.ultima ? (
              <>
                A batir <em>tu marca</em>
              </>
            ) : (
              <>
                Tu <em>batalla</em>
              </>
            )}
          </h2>
          <p className="a-lead" style={{ marginTop: 0, marginBottom: 14 }}>
            {mejor.prueba.marca === r.ultima ? "Repite formato y bate tu marca en" : "La que mejor encaja con tus genes es"} <em>{mejor.nombre}</em>.
            {r.tiempo && mejor.prueba.marca === r.ultima && ` Hiciste ${enHoras(r.tiempo)}: ve a por ${enHoras(objetivo(r.tiempo))}.`}
            {!mejor.carreras.length && " Aún no tenemos sus fechas en el calendario."}
          </p>
          <div className="a-grid">
            {[...mejor.carreras.slice(0, 2).map((x) => ({ x, n: mejor.nombre })), ...alternativas.flatMap((o) => o.carreras.slice(0, 1).map((x) => ({ x, n: o.nombre })))].map(({ x, n }) => (
              <Link key={x.id} href={`/app/batalla/${x.id}`} className="a-card link a-rec">
                <span className="top">
                  <span className="a-h3">{x.nombre}</span>
                  <span className="mono dim">{x.fechas}</span>
                </span>
                <span className="meta">
                  <Pill tone={n === mejor.nombre ? "lima" : undefined}>{n === mejor.nombre ? `Para ti: ${n}` : n}</Pill>
                  {x.aviso && <Pill tone="aviso">Suele agotarse</Pill>}
                  {x.provisional && <Pill tone="aviso">Fecha provisional</Pill>}
                </span>
              </Link>
            ))}
          </div>
          <Link href="/app/origen" className="a-btn ghost full" style={{ marginTop: 12 }}>
            Repetir el test
          </Link>
        </section>
      </div>

      <ShareSheet open={share} onClose={() => setShare(false)} texto={textoGen(g.k, p.genH, p.papel)}>
        {s.perfil.foto ? (
          <PosterCromo gen={r.dominante} niveles={r.niveles} foto={s.perfil.foto} alias={s.perfil.alias} genH={p.papel || p.genH} etiqueta={p.papel ? "Cuatro genes" : undefined} />
        ) : (
          <StoryGen gen={r.dominante} />
        )}
      </ShareSheet>
    </>
  );
}

export default function Page() {
  return (
    <Ready>
      <Resultado />
    </Ready>
  );
}
