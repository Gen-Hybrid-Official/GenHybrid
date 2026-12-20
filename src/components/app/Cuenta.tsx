"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ComponentProps, type FormEvent } from "react";
import { GEN, GENES } from "@/components/landing/data";
import { GenIcon } from "@/components/landing/Badge";
import {
  DEMO, cambiarPassword, crearCuenta, enlaceCaducadoTipo, entrar, pedirCuenta, recuperar, usePeticion, useSesion,
  type Motivo, type Peticion, type Respuesta,
} from "@/lib/app/auth";
import { INTRO_TRAS_TEST, acciones, usePendiente } from "@/lib/app/store";
import { FotoStock } from "./FotoStock";
import { Icon } from "./Icon";
import { Sheet, genStyle } from "./ui";

const PORQUE: Record<Motivo, string> = {
  origen: "Último paso: crea tu cuenta y tu cromo se abre al momento.",
  forja: "Crea tu cuenta para entrar en el reto y guardar cada entreno.",
  batalla: "Crea tu cuenta para ver quién va y decir que tú también.",
  perfil: "Crea tu cuenta y estrena tu cromo.",
  voto: "Crea tu cuenta para votar lo próximo.",
};

const MIN = 8;
const RESULTADO = "/app/origen/resultado";

/** Enlace que pide cuenta: sin sesión abre la ventana de registro en lugar de navegar. */
export function LinkCuenta({ motivo, onClick, ...p }: ComponentProps<typeof Link> & { motivo: Motivo; href: string }) {
  const { estado } = useSesion();
  return (
    <Link
      {...p}
      onClick={(e) => {
        if (estado === "fuera") {
          e.preventDefault();
          pedirCuenta({ motivo, destino: p.href, modo: "crear" });
          return;
        }
        onClick?.(e);
      }}
    />
  );
}

/** Enlace al test, que no pide cuenta. Con un test a medio guardar, lleva a su resultado. */
export function LinkTest({ children, ...p }: Omit<ComponentProps<typeof Link>, "href">) {
  const pendiente = usePendiente();
  return (
    <Link {...p} href={pendiente ? "/app/origen/resultado" : "/app/origen"}>
      {pendiente ? "Ver mi gen" : children}
    </Link>
  );
}

/** Ventana de registro. Va una sola vez, en AppShell. */
export function CuentaSheet() {
  const p = usePeticion();
  const sesion = useSesion();
  if (sesion.estado === "dentro" && sesion.recuperando)
    return (
      <Sheet open onClose={() => {}} title="Nueva contraseña">
        <NuevaPassword />
      </Sheet>
    );
  return (
    <Sheet open={!!p} onClose={() => pedirCuenta(null)} title={p?.modo === "entrar" ? "Entrar" : "Crea tu cuenta"}>
      {p && <Formulario p={p} />}
    </Sheet>
  );
}

function Formulario({ p }: { p: NonNullable<Peticion> }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [ver, setVer] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const crear = p.modo === "crear";
  // Viene del test: al registrarse ve su cromo y luego sigue la bienvenida
  const conTest = !!usePendiente();

  const pedir = async (fn: () => Promise<Respuesta>) => {
    setError("");
    setAviso("");
    setEnviando(true);
    const r = await fn().catch((): Respuesta => ({ ok: false, error: "No hemos podido conectar. Prueba otra vez en un momento." }));
    setEnviando(false);
    if (!r.ok) setError(r.error);
    return r;
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const correo = email.trim().toLowerCase();
    const r = await pedir(() => (crear ? crearCuenta(correo, pass, conTest ? RESULTADO : undefined) : entrar(correo, pass)));
    if (!r.ok) return;
    if (r.confirmar) {
      setAviso(`Te hemos enviado un enlace a ${correo}. Ábrelo en este navegador para activar tu cuenta. Si ya tenías una, entra con ella.`);
      return;
    }
    pedirCuenta(null);
    if (crear) {
      acciones.ponerIntro(conTest ? INTRO_TRAS_TEST : 0);
      router.push(conTest ? RESULTADO : "/app/bienvenida");
    } else if (p.destino) router.push(p.destino);
  };

  const olvido = async () => {
    const correo = email.trim().toLowerCase();
    if (!correo) {
      setError("Escribe tu correo y te enviamos un enlace para cambiarla.");
      return;
    }
    const r = await pedir(() => recuperar(correo));
    if (r.ok) setAviso(`Si hay una cuenta con ${correo}, te llegará un enlace para cambiar la contraseña.`);
  };

  if (aviso)
    return (
      <div className="a-cuenta" role="status">
        <p className="a-lead">
          <Icon n="correo" size={18} /> {aviso}
        </p>
        <button type="button" className="a-btn ghost full" onClick={() => { setAviso(""); pedirCuenta({ ...p, modo: "entrar" }); }}>
          Ya lo tengo, entrar
        </button>
      </div>
    );

  return (
    <form className="a-cuenta" onSubmit={enviar}>
      <p className="a-lead">{crear ? PORQUE[p.motivo] : "Qué bien verte otra vez."}</p>
      <label className="a-field">
        <span>Correo</span>
        <input className="a-input" type="email" name="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" />
      </label>
      <div className="a-field">
        <label htmlFor="cuenta-pass" className="a-lab" style={{ margin: 0 }}>
          Contraseña
        </label>
        <div className="a-pass">
          <input
            id="cuenta-pass" className="a-input" type={ver ? "text" : "password"} name="password" required minLength={crear ? MIN : undefined}
            autoComplete={crear ? "new-password" : "current-password"} value={pass} onChange={(e) => setPass(e.target.value)}
            placeholder={crear ? `${MIN} caracteres o más` : "Tu contraseña"}
          />
          <button type="button" className="a-link" aria-pressed={ver} onClick={() => setVer(!ver)}>
            {ver ? "Ocultar" : "Ver"}
          </button>
        </div>
      </div>
      <p className="a-error" role="alert">
        {error}
      </p>
      <button type="submit" className="a-btn full" disabled={enviando}>
        {enviando ? "Un segundo…" : crear ? "Crear cuenta" : "Entrar"}
      </button>
      <div className="a-cuenta-pie">
        <button type="button" className="a-link" onClick={() => { setError(""); pedirCuenta({ ...p, modo: crear ? "entrar" : "crear" }); }}>
          {crear ? "Ya tengo cuenta" : "Crear una cuenta"}
        </button>
        {!crear && (
          <button type="button" className="a-link" onClick={olvido} disabled={enviando}>
            He olvidado mi contraseña
          </button>
        )}
      </div>
      {crear && (
        <p className="a-note">
          Al crear tu cuenta aceptas cómo tratamos tus datos: lo contamos en la <Link href="/privacidad">política de privacidad</Link>.
        </p>
      )}
      {DEMO && <p className="a-ejemplo mono">Cuenta simulada en local: vale cualquier contraseña y no se guarda</p>}
    </form>
  );
}

function NuevaPassword() {
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  return (
    <form
      className="a-cuenta"
      onSubmit={async (e) => {
        e.preventDefault();
        setEnviando(true);
        const r = await cambiarPassword(pass);
        setEnviando(false);
        if (!r.ok) setError(r.error);
      }}
    >
      <label className="a-field">
        <span>Contraseña nueva</span>
        <input className="a-input" type="password" autoComplete="new-password" required minLength={MIN} value={pass} onChange={(e) => setPass(e.target.value)} placeholder={`${MIN} caracteres o más`} />
      </label>
      <p className="a-error" role="alert">
        {error}
      </p>
      <button type="submit" className="a-btn full" disabled={enviando}>
        Guardar contraseña
      </button>
    </form>
  );
}

const VACIO = {
  perfil: { t: <>Tu cromo está <em>sin estrenar</em></>, d: "Regístrate para comenzar: descubre tu gen, ponle tu cara al cromo y guarda cada entreno." },
  forja: { t: <>La Forja <em>te espera</em></>, d: "Regístrate para entrar en el reto: 10 retos en 17 días para encender tus cuatro genes." },
} as const;

/** Pantalla para quien aún no tiene cuenta: abanico de cromos por abrir y registro. */
export function SinCuenta({ motivo, destino }: { motivo: keyof typeof VACIO; destino: string }) {
  const { t, d } = VACIO[motivo];
  useSesion(); // se vuelve a pintar si el enlace de cambiar contraseña falla
  const caducado = enlaceCaducadoTipo();
  return (
    <section className={`a-vacio ${motivo}`} aria-labelledby="h-vacio">
      {motivo === "forja" && <FotoStock foto="forja" />}
      {motivo !== "forja" && (
        <div className="a-abanico" aria-hidden="true">
          {GENES.map((g) => (
            <span key={g.k} className="a-carta" style={genStyle(g.k)}>
              <Image src={g.img} alt="" fill sizes="200px" style={{ objectPosition: g.pos }} />
              <GenIcon k={g.k} />
              <b>{GEN[g.k].nombre}</b>
            </span>
          ))}
        </div>
      )}
      <div className="a-vacio-txt">
        <h1 id="h-vacio" className="a-h1">
          {t}
        </h1>
        <p className="a-lead">{d}</p>
        {caducado && (
          <p className="a-note a-peligro" role="alert">
            {caducado === "recovery"
              ? "El enlace para cambiar la contraseña ha caducado o ya se usó. Pulsa «Ya tengo cuenta» y luego «He olvidado mi contraseña» para pedir otro."
              : "El enlace para activar tu cuenta ha caducado o ya se usó. Si ya la activaste, pulsa «Ya tengo cuenta» y entra con tu correo y contraseña."}
          </p>
        )}
        <div className="a-row">
          <button type="button" className="a-btn" onClick={() => pedirCuenta({ motivo, destino, modo: "crear" })}>
            Crear mi cuenta <Icon n="flecha" size={18} />
          </button>
          <button type="button" className="a-btn ghost" onClick={() => pedirCuenta({ motivo, destino, modo: "entrar" })}>
            Ya tengo cuenta
          </button>
        </div>
      </div>
    </section>
  );
}
