"use client";

import { Ready } from "@/components/app/AppShell";
import Link from "next/link";
import { useState, type ChangeEvent } from "react";
import { GenIcon } from "@/components/landing/Badge";
import { GEN } from "@/components/landing/data";
import { CromoUser } from "@/components/app/CromoUser";
import { Icon } from "@/components/app/Icon";
import { PosterCromo, ShareSheet, textoGen } from "@/components/app/Share";
import { Ejemplo, GenBars, Pill, genStyle } from "@/components/app/ui";
import { borrarCuenta, cambiarEmail, recuperar, salir, useSesion } from "@/lib/app/auth";
import { DEMO, FGOAL, FOTO_EJEMPLO, RACES, RECIBIDAS, type GenKey } from "@/lib/app/data";
import { progreso } from "@/lib/app/logic";
import { acciones, useApp, useCuenta, type Perfil as PerfilT } from "@/lib/app/store";
import { useEstadoNube, useRecibidas } from "@/lib/app/nube";
import { reducir } from "@/lib/app/foto";
import { Avisos } from "@/components/app/Avisos";

const MODOS: NonNullable<PerfilT["modalidad"]>[] = ["Individual", "Parejas", "Relevos"];

function Perfil() {
  const s = useApp();
  const uid = useCuenta();
  const rec = useRecibidas(DEMO ? null : uid);
  // Con NEXT_PUBLIC_DEMO=1, solicitudes de ejemplo guardadas en el navegador; si no, las reales de Supabase
  const recibidas: { id: string; alias: string; gen: GenKey; carrera: string; busca: string; estado?: "ok" | "no"; instagram?: string | null }[] = DEMO
    ? RECIBIDAS.map((q) => ({ ...q, estado: s.recibidas[q.id] }))
    : (rec.lista ?? []).map((q) => ({
        id: q.solicitud,
        alias: q.alias,
        gen: q.gen,
        carrera: RACES.find((r) => r.id === q.carrera)?.nombre ?? q.carrera,
        busca: q.busca[0] ?? "",
        estado: q.estado === "pendiente" ? undefined : q.estado,
        instagram: q.instagram,
      }));
  const responder = (id: string, r: "ok" | "no") => (DEMO ? acciones.responder(id, r) : rec.responder(id, r));
  const deshacer = (id: string) => (DEMO ? acciones.deshacerRespuesta(id) : rec.responder(id, "pendiente"));
  const { email } = useSesion();
  const p = s.perfil;
  const r = s.resultado;
  const [alias, setAlias] = useState(p.alias ?? "");
  const [ciudad, setCiudad] = useState(p.ciudad ?? "");
  const [ig, setIg] = useState(p.instagram ?? "");
  const [modo, setModo] = useState<PerfilT["modalidad"]>(p.modalidad ?? "Individual");
  const [msg, setMsg] = useState("");
  const [guardado, setGuardado] = useState(false);
  const [editando, setEditando] = useState(false);
  const [correo, setCorreo] = useState("");
  const [aviso, setAviso] = useState("");
  const [avisoCuenta, setAvisoCuenta] = useState("");
  const [borrar, setBorrar] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const nube = useEstadoNube();
  const [share, setShare] = useState(false);

  const f = progreso(r, s.entrenos);
  const dias = f.total;
  const forjado = f.genH;
  const niveles = r ? f.niveles : null;
  const gen = r?.dominante ?? "viento";
  const mias = RACES.filter((x) => s.estados[x.id] === "voy" || s.estados[x.id] === "gustaria");

  const onFoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      acciones.guardarPerfil({ foto: await reducir(f) });
      setMsg("Foto guardada en tu cromo.");
    } catch {
      setMsg("No hemos podido leer esa foto. Prueba con otra.");
    }
  };

  const editar = () => {
    setAlias(p.alias ?? "");
    setCiudad(p.ciudad ?? "");
    setIg(p.instagram ?? "");
    setModo(p.modalidad ?? "Individual");
    setCorreo(email ?? "");
    setAviso("");
    setGuardado(false);
    setEditando(true);
  };

  const guardar = async () => {
    acciones.guardarPerfil({ alias: alias.trim(), ciudad: ciudad.trim(), instagram: ig.trim(), modalidad: modo });
    setGuardado(true);
    setEditando(false);
    const nuevo = correo.trim().toLowerCase();
    if (nuevo && email && nuevo !== email.toLowerCase()) {
      const r = await cambiarEmail(nuevo);
      setAviso(r.ok ? `Te hemos mandado un enlace a ${nuevo}. Ábrelo para confirmar el cambio de correo.` : r.error);
    }
  };

  const restablecer = async () => {
    if (!email) return;
    setOcupado(true);
    const r = await recuperar(email);
    setOcupado(false);
    setAvisoCuenta(r.ok ? `Te hemos mandado un correo a ${email} para poner una contraseña nueva.` : r.error);
  };

  const borrarTodo = async () => {
    setOcupado(true);
    const r = await borrarCuenta();
    setOcupado(false);
    if (!r.ok) setAvisoCuenta(r.error);
  };

  return (
    <>
      {!r && (
        <p className="a-banner">
          <Icon n="origen" size={18} /> Haz el test de Origen y tu cromo llevará tu gen dominante.
        </p>
      )}
      <div className="a-two side">
        <section className="a-sec a-stick" style={{ marginTop: 8 }} aria-label="Tu cromo">
          {r ? (
            <div className="a-perfil-cromo">
              <CromoUser gen={gen} niveles={niveles} foto={p.foto ?? FOTO_EJEMPLO.src} fotoPos={p.foto ? undefined : FOTO_EJEMPLO.pos} ejemplo={!p.foto} alias={p.alias} genH={forjado || f.papel} etiqueta={forjado ? undefined : f.papel ? "Cuatro genes" : "Gen dominante"} vivo />
            </div>
          ) : (
            // Sin test, el cromo está cerrado y borroso, como al hacer el test sin cuenta
            <div className="a-perfil-cromo a-cerrado" style={genStyle(gen)}>
              <div aria-hidden="true">
                <CromoUser gen={gen} niveles={null} />
              </div>
              <span className="a-cerrado-k">
                <Icon n="candado" size={26} />
              </span>
            </div>
          )}
          {r ? (
            <div className="a-row">
              <label className="a-file">
                <Icon n="camara" size={18} />
                {p.foto ? "Cambiar foto" : "Poner mi foto"}
                <input type="file" accept="image/*" onChange={onFoto} />
              </label>
              <button type="button" className="a-btn" onClick={() => setShare(true)}>
                <Icon n="compartir" size={18} /> Compartir mi cromo
              </button>
            </div>
          ) : (
            // Sin test no hay cromo propio: la foto se pone al ver el resultado
            <p className="a-lead">Tu cromo se abre al hacer el test de Origen. Entonces le pones tu foto.</p>
          )}
          <p className="a-note" role="status">
            {msg}
          </p>
        </section>

        <div>
          <section className="a-sec" aria-labelledby="h-genes">
            <h2 id="h-genes" className="a-h2">
              Mis <em>genes</em>
            </h2>
            {r ? (
              <div className="a-card">
                <GenBars niveles={f.niveles} base={r.niveles} />
                <Link href="/app/origen" className="a-link" style={{ marginTop: 10 }}>
                  Repetir el test <Icon n="flecha" size={18} />
                </Link>
              </div>
            ) : (
              <Link href="/app/origen" className="a-btn full">
                Hacer el test de Origen
              </Link>
            )}
          </section>

          <section className="a-sec" aria-labelledby="h-pf">
            <Link href="/app/forja" className="a-card link a-special">
              <p className="mono a-kick">La Forja</p>
              <h2 id="h-pf" className="a-h2">
                {Math.min(dias, FGOAL)}/{FGOAL} · {f.estado}
              </h2>
              <p className="a-link">
                Ver mi reto de Reyes <Icon n="flecha" size={18} />
              </p>
            </Link>
          </section>

          <section className="a-sec" aria-labelledby="h-mias">
            <h2 id="h-mias" className="a-h2">
              Mis <em>carreras</em>
            </h2>
            {mias.length ? (
              <div className="a-grid">
                {mias.map((x) => (
                  <Link key={x.id} href={`/app/batalla/${x.id}`} className="a-card link a-rec">
                    <span className="top">
                      <span className="a-h3">{x.nombre}</span>
                      <Pill tone={s.estados[x.id] === "voy" ? "lima" : undefined}>{s.estados[x.id] === "voy" ? "Voy" : "Me gustaría"}</Pill>
                    </span>
                    <span className="mono dim">{x.fechas}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="a-lead" style={{ marginTop: 0 }}>
                Aún no has marcado ninguna. Entra en una <Link href="/app/batalla">carrera</Link> y pulsa «Voy».
              </p>
            )}
          </section>

          <section className="a-sec" aria-labelledby="h-sol">
            <h2 id="h-sol" className="a-h2">
              Solicitudes <em>recibidas</em>
            </h2>
            {!recibidas.length && (
              <p className="a-lead" style={{ marginTop: 0 }}>
                Aún no tienes solicitudes. Cuando alguien de tu carrera quiera contactar contigo, aparecerá aquí y decidirás tú.
              </p>
            )}
            <div className="a-grid">
              {recibidas.map((q) => {
                const st = q.estado;
                return (
                  <div key={q.id} className="a-card a-req" style={genStyle(q.gen)}>
                    <div className="who">
                      <GenIcon k={q.gen} />
                      <div>
                        <b>{q.alias}</b>
                        <p className="a-note" style={{ margin: 0 }}>
                          {GEN[q.gen].nombre} · {q.carrera}
                          {q.busca && <> · busca {q.busca.toLowerCase()}</>}
                        </p>
                      </div>
                    </div>
                    {st ? (
                      <div>
                        <div className="a-row" style={{ marginTop: 0, alignItems: "center" }}>
                          <Pill tone={st === "ok" ? "lima" : undefined}>{st === "ok" ? "Aceptada: ya veis vuestro Instagram" : "Rechazada"}</Pill>
                          <button type="button" className="a-link" onClick={() => deshacer(q.id)}>
                            Deshacer
                          </button>
                        </div>
                        {st === "ok" && q.instagram && (
                          <p className="a-note" style={{ margin: "8px 0 0" }}>
                            Su Instagram:{" "}
                            <a href={`https://instagram.com/${q.instagram}`} target="_blank" rel="noopener noreferrer">
                              @{q.instagram}
                            </a>
                          </p>
                        )}
                        {st === "ok" && !p.instagram && (
                          <p className="a-note" style={{ margin: "8px 0 0" }}>
                            Añade tu Instagram abajo para que pueda escribirte.
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="a-row" style={{ marginTop: 0 }}>
                        <button type="button" className="a-btn ghost" onClick={() => responder(q.id, "no")}>
                          Rechazar
                        </button>
                        <button type="button" className="a-btn" onClick={() => responder(q.id, "ok")}>
                          Aceptar
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {DEMO && <Ejemplo>Solicitudes de ejemplo</Ejemplo>}
          </section>

          <section className="a-sec" aria-labelledby="h-edit">
            <h2 id="h-edit" className="a-h2">
              Tus <em>datos</em>
            </h2>
            {!editando ? (
              <div className="a-card">
                <dl className="a-datos">
                  {(
                    [
                      ["Alias", p.alias],
                      ["Ciudad", p.ciudad],
                      ["Instagram", p.instagram ? `@${p.instagram.replace(/^@+/, "")}` : undefined],
                      ["Modalidad preferida", p.modalidad ?? "Individual"],
                      ["Correo", email ?? undefined],
                    ] as const
                  ).map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd className={v ? undefined : "vacio"}>{v || "Sin rellenar"}</dd>
                    </div>
                  ))}
                </dl>
                <button type="button" className="a-btn full" style={{ marginTop: 20 }} onClick={editar}>
                  Editar perfil
                </button>
                {guardado && (
                  <p className={nube.estado === "error" ? "a-note" : "a-note a-ok"} role="status">
                    {DEMO || nube.estado === "quieto" || nube.estado === "ok" ? (
                      <>
                        <Icon n="check" size={16} /> Perfil guardado en tu cuenta.
                      </>
                    ) : nube.estado === "subiendo" ? (
                      "Guardando…"
                    ) : (
                      <>No hemos podido guardarlo en tu cuenta (queda en este navegador). Prueba otra vez en un momento. {nube.detalle && <span className="mono">({nube.detalle})</span>}</>
                    )}
                  </p>
                )}
                {aviso && (
                  <p className="a-note" role="status">
                    {aviso}
                  </p>
                )}
              </div>
            ) : (
              <form
                className="a-card"
                onSubmit={(e) => {
                  e.preventDefault();
                  guardar();
                }}
              >
                <label className="a-field" style={{ marginTop: 0 }}>
                  <span>Alias</span>
                  <input className="a-input" value={alias} onChange={(e) => setAlias(e.target.value)} placeholder="Cómo te verá la Gen H" maxLength={24} />
                </label>
                <label className="a-field">
                  <span>Ciudad</span>
                  <input className="a-input" value={ciudad} onChange={(e) => setCiudad(e.target.value)} placeholder="Desde dónde sales" />
                </label>
                <label className="a-field">
                  <span>Instagram</span>
                  <input className="a-input" value={ig} onChange={(e) => setIg(e.target.value)} placeholder="@tuusuario (solo lo ve quien aceptes)" />
                </label>
                <label className="a-field">
                  <span>Modalidad preferida</span>
                  <select className="a-input" value={modo} onChange={(e) => setModo(e.target.value as PerfilT["modalidad"])}>
                    {MODOS.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </label>
                {email && (
                  <label className="a-field">
                    <span>Correo</span>
                    <input className="a-input" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="email" />
                  </label>
                )}
                <div className="a-row" style={{ marginTop: 20 }}>
                  <button type="button" className="a-btn ghost" onClick={() => setEditando(false)}>
                    Cancelar
                  </button>
                  <button type="submit" className="a-btn">
                    Guardar
                  </button>
                </div>
                <p className="a-note">Si cambias el correo, te mandamos un enlace a la dirección nueva para confirmarlo.</p>
              </form>
            )}
            <p className="a-note">Tu perfil, tu test y tus entrenos se guardan en tu cuenta: los verás en cualquier móvil.</p>
          </section>

          {email && (
            <div className="a-perfil-bloque">
              <Avisos />
            </div>
          )}

          <div className="a-perfil-bloque">
            <Link href="/app/proximamente" className="a-btn ghost full">
              <Icon n="rayo" size={18} /> Votar lo próximo
            </Link>
          </div>

          <div className="a-perfil-bloque a-card a-zona-cuenta" role="group" aria-label="Tu cuenta">
            {email && <p className="a-note">Has entrado como {email}</p>}
            <ul className="a-cuenta-lista">
              <li>
                <Link href="/app/ayuda" className="a-link">
                  Preguntas frecuentes e instalar la app
                </Link>
              </li>
              {email && (
                <li>
                  <button type="button" className="a-link" onClick={restablecer} disabled={ocupado}>
                    Restablecer contraseña
                  </button>
                </li>
              )}
              <li>
                <button type="button" className="a-link" onClick={() => salir()}>
                  Cerrar sesión
                </button>
              </li>
              {email && (
                <li>
                  {!borrar ? (
                    <button type="button" className="a-link a-peligro" onClick={() => setBorrar(true)}>
                      Borrar cuenta
                    </button>
                  ) : (
                    <div className="a-card band" role="alertdialog" aria-labelledby="h-borrar">
                      <p id="h-borrar" className="a-h3">
                        ¿Borrar tu cuenta?
                      </p>
                      <p className="a-note">Se borran tu cromo, tu test, tus entrenos, tus carreras y tus solicitudes. No se puede deshacer.</p>
                      <div className="a-row">
                        <button type="button" className="a-btn ghost" onClick={() => setBorrar(false)} disabled={ocupado}>
                          Cancelar
                        </button>
                        <button type="button" className="a-btn a-btn-peligro" onClick={borrarTodo} disabled={ocupado}>
                          {ocupado ? "Borrando…" : "Sí, borrar mi cuenta"}
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              )}
            </ul>
            {avisoCuenta && (
              <p className="a-note" role="status">
                {avisoCuenta}
              </p>
            )}
          </div>
        </div>
      </div>

      <ShareSheet
        open={share}
        onClose={() => setShare(false)}
        texto={textoGen(gen, forjado, f.papel)}
      >
        <PosterCromo gen={gen} niveles={niveles} foto={p.foto ?? FOTO_EJEMPLO.src} fotoPos={p.foto ? undefined : FOTO_EJEMPLO.pos} ejemplo={!p.foto} alias={p.alias} genH={forjado || f.papel} etiqueta={f.papel ? "Cuatro genes" : undefined} />
      </ShareSheet>
    </>
  );
}

export default function Page() {
  return (
    <Ready cuenta="perfil">
      <Perfil />
    </Ready>
  );
}
