"use client";

import { Ready } from "@/components/app/AppShell";
import Link from "next/link";
import { useState } from "react";
import { LinkCuenta } from "@/components/app/Cuenta";
import { FotoStock } from "@/components/app/FotoStock";
import { Icon } from "@/components/app/Icon";
import { Chips, Ejemplo, RaceRow } from "@/components/app/ui";
import { MARCAS, MONTHS, RACES, type Marca } from "@/lib/app/data";
import { diasHasta, hoy, parseD } from "@/lib/app/logic";
import { useSesion } from "@/lib/app/auth";
import { useApp } from "@/lib/app/store";

const ESTADO = { voy: "Voy", gustaria: "Me gustaría", dudas: "Tengo dudas" } as const;

function Batalla() {
  const s = useApp();
  const fuera = useSesion().estado !== "dentro";
  const [marca, setMarca] = useState<"Todas" | Marca>("Todas");
  const [ciudad, setCiudad] = useState("Todas");
  const hoyD = hoy();

  const ciudades = ["Todas", ...new Set(RACES.map((r) => r.ciudad))];
  const lista = RACES.filter((r) => (marca === "Todas" || r.marca === marca) && (ciudad === "Todas" || r.ciudad === ciudad)).sort((a, b) =>
    a.inicio.localeCompare(b.inicio),
  );
  const grupos = new Map<string, typeof lista>();
  lista.forEach((r) => {
    const d = parseD(r.inicio);
    const k = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    grupos.set(k, [...(grupos.get(k) ?? []), r]);
  });
  const mia = RACES.filter((r) => s.estados[r.id] === "voy").sort((a, b) => a.inicio.localeCompare(b.inicio))[0];
  const van = (id: string, n: number) => n + (s.estados[id] === "voy" ? 1 : 0);

  return (
    <>
      {mia ? (
        <Link href={`/app/batalla/${mia.id}`} className="a-hero a-next a-bleed" aria-label={`Tu próxima batalla: ${mia.nombre}, faltan ${diasHasta(mia.inicio, hoyD)} días. Ver la sala`}>
          <FotoStock foto="batalla" />
          <p className="mono a-kick">Tu próxima batalla</p>
          <h1 className="a-h1">{mia.nombre}</h1>
          <div className="a-count">
            <b>{diasHasta(mia.inicio, hoyD)}</b>
            <span className="a-h3">días</span>
          </div>
          <p className="a-lead">{mia.fechas}</p>
          <p className="a-link">
            Ver la sala <Icon n="flecha" size={18} />
          </p>
        </Link>
      ) : (
        <section className="a-hero a-bleed" aria-labelledby="h-bat">
          <FotoStock foto="batalla" />
          <p className="mono a-kick">Tu próxima batalla</p>
          <h1 id="h-bat" className="a-h1">
            Elige tu <em>batalla</em>
          </h1>
          <p className="a-lead">Entra en una carrera y pulsa «Voy». La verás aquí con su cuenta atrás.</p>
          {!s.resultado && (
            <LinkCuenta motivo="origen" href="/app/origen" className="a-btn" style={{ marginTop: 18 }}>
              ¿No sabes cuál? Haz el test de Origen
            </LinkCuenta>
          )}
        </section>
      )}

      <section className="a-sec" aria-labelledby="h-todas">
        <h2 id="h-todas" className="a-h2">
          Todas las <em>batallas</em>
        </h2>
        <p className="a-lead" style={{ marginTop: 0, marginBottom: 16 }}>
          HYROX, DEKA y HYATLON en un solo calendario.
        </p>
        <Chips label="Filtrar por marca" options={["Todas", ...MARCAS] as const} value={marca} onChange={setMarca} />
        <label className="a-field" style={{ maxWidth: 360 }}>
          <span>Ciudad</span>
          <select className="a-input" value={ciudad} onChange={(e) => setCiudad(e.target.value)}>
            {ciudades.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <p className="a-note" aria-live="polite">
          {lista.length} {lista.length === 1 ? "carrera" : "carreras"}
        </p>
        {lista.length ? (
          [...grupos].map(([mes, rs]) => (
            <div key={mes}>
              <h3 className="mono a-month">{mes}</h3>
              <div className="a-grid g2">
                {rs.map((r) => (
                  <RaceRow key={r.id} r={r} van={fuera ? undefined : van(r.id, r.van)} estado={s.estados[r.id] ? ESTADO[s.estados[r.id]] : undefined} />
                ))}
              </div>
            </div>
          ))
        ) : (
          <p className="a-lead">No hay carreras con ese filtro. Prueba con otra ciudad.</p>
        )}
        <Ejemplo>Fechas pendientes de verificar con cada organizador.{!fuera && " Contadores de ejemplo."}</Ejemplo>
      </section>
    </>
  );
}

export default function Page() {
  return (
    <Ready>
      <Batalla />
    </Ready>
  );
}
