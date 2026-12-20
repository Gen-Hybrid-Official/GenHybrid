"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Ready } from "@/components/app/AppShell";
import { FotoStock } from "@/components/app/FotoStock";
import { Icon } from "@/components/app/Icon";
import { InstalarBreve } from "@/components/app/Instalar";
import { genStyle } from "@/components/app/ui";
import { GenIcon } from "@/components/landing/Badge";
import { GEN, GENES } from "@/components/landing/data";
import { HybridMark } from "@/components/HybridMark";
import { acciones, useApp } from "@/lib/app/store";

type Paso = { fondo: ReactNode; t: ReactNode; d: string; extra?: ReactNode; si: string; href?: string; no?: string };

const foto = (k: "viento" | "fuego", pos: string) => (
  <div className={`a-stock intro ${k}`} aria-hidden="true">
    <Image src={GEN[k].img} alt="" fill priority sizes="100vw" style={{ objectPosition: pos }} />
  </div>
);

const PASOS: Paso[] = [
  {
    fondo: foto("viento", "50% 30%"),
    t: <>Empieza tu primera carrera o elige <em>la siguiente</em></>,
    d: "Con Gen Hybrid sabes de qué partes, entrenas lo que te falta y llegas a la salida con gente que va a tu misma prueba.",
    si: "Empezar",
  },
  {
    fondo: foto("fuego", "50% 20%"),
    t: <>Descubre tu <em>origen</em></>,
    d: "Naciste de un elemento: es lo que mejor se te da. En 2 minutos sabrás cuál es el tuyo y qué carrera encaja contigo.",
    extra: (
      <ul className="a-intro-genes">
        {GENES.map((g) => (
          <li key={g.k} style={genStyle(g.k)}>
            <GenIcon k={g.k} />
            {g.nombre}
          </li>
        ))}
      </ul>
    ),
    si: "Hacer el test ahora",
    href: "/app/origen",
    no: "Lo hago luego",
  },
  {
    fondo: <FotoStock foto="forja" />,
    t: <>Enciende el resto en <em>La Forja</em></>,
    d: "10 retos en 17 días, del 21 de diciembre a Reyes, con más para el gen que más lo necesita. Enciende los cuatro y serás Gen H.",
    si: "Siguiente",
  },
  {
    fondo: <FotoStock foto="batalla" />,
    t: <>Elige tu <em>batalla</em></>,
    d: "HYROX, HYATLON, DEKA y ATHX en un solo calendario. Marca la tuya, mira quién va y encuentra pareja, relevo o compañía de viaje.",
    si: "Ver las batallas",
    href: "/app/batalla",
    no: "Ir al inicio",
  },
];
const ORIGEN = 1;

function Bienvenida() {
  const s = useApp();
  const router = useRouter();
  // La pantalla vive en el almacén: Next conserva el estado de React al navegar y volvería a la de antes.
  // `fin` solo evita que se vea la primera pantalla mientras se sale.
  const [fin, setFin] = useState(0);
  // Al ir al test se guarda ya la pantalla siguiente: `saliendo` congela la actual hasta que cambia la página
  const [saliendo, setSaliendo] = useState<number | null>(null);
  const i = Math.min(saliendo ?? s.intro ?? fin, PASOS.length - 1);
  const titulo = useRef<HTMLHeadingElement>(null);
  const p = PASOS[i];
  const ultimo = i === PASOS.length - 1;
  const hecho = i === ORIGEN && !!s.resultado;

  useEffect(() => titulo.current?.focus({ preventScroll: true }), [i]);
  // Next guarda la pantalla oculta al navegar: al volver, sin congelar
  useEffect(() => () => setSaliendo(null), []);

  const ir = (n: number) => acciones.ponerIntro(n);
  const terminar = (href: string) => {
    setFin(i);
    acciones.ponerIntro(null);
    router.push(href);
  };
  const si = () => {
    if (ultimo) terminar(p.href!);
    else if (p.href && !hecho) {
      // Al acabar el test, el resultado ofrece seguir por la pantalla siguiente
      setSaliendo(i);
      acciones.ponerIntro(i + 1);
      router.push(p.href);
    } else ir(i + 1);
  };

  return (
    <section className="a-intro" aria-label="Bienvenida">
      <div className="a-intro-bg" key={i}>
        {p.fondo}
      </div>
      <div className="a-intro-in">
        <div className="a-intro-top">
          <div className="a-intro-prog" role="img" aria-label={`Pantalla ${i + 1} de ${PASOS.length}`}>
            {PASOS.map((_, k) => (
              <i key={k} className={k <= i ? "on" : ""} />
            ))}
          </div>
          <div className="a-intro-bar">
            <HybridMark size={28} />
            <button type="button" className="a-link" onClick={() => terminar("/app")}>
              Saltar
            </button>
          </div>
        </div>
        <div className="a-intro-txt" key={i}>
          <h1 ref={titulo} tabIndex={-1} className="a-h1">
            {p.t}
          </h1>
          <p className="a-lead">{p.d}</p>
          {p.extra}
          {ultimo && <InstalarBreve />}
          <div className="a-row">
            <button type="button" className="a-btn" onClick={si}>
              {hecho ? "Siguiente" : p.si} <Icon n="flecha" size={18} />
            </button>
            {p.no && !hecho && (
              <button type="button" className="a-btn ghost" onClick={() => (ultimo ? terminar("/app") : ir(i + 1))}>
                {p.no}
              </button>
            )}
          </div>
          {i > 0 && (
            <button type="button" className="a-link a-intro-atras" onClick={() => ir(i - 1)}>
              <Icon n="atras" size={18} /> Atrás
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Page() {
  return (
    <Ready cuenta="perfil">
      <Bienvenida />
    </Ready>
  );
}
