"use client";

import { Ready } from "@/components/app/AppShell";
import { Icon } from "@/components/app/Icon";
import { Ejemplo, Pill } from "@/components/app/ui";
import { FEATS } from "@/lib/app/data";
import { pedirCuenta, useSesion } from "@/lib/app/auth";
import { acciones, useApp } from "@/lib/app/store";

function Proximamente() {
  const s = useApp();
  const fuera = useSesion().estado !== "dentro";
  return (
    <>
      <section className="a-head" aria-labelledby="h-prox">
        <p className="mono a-kick">Próximamente</p>
        <h1 id="h-prox" className="a-h1">
          Tú decides <em>lo próximo</em>
        </h1>
        <p className="a-lead">Vota lo que más quieras. Lo más votado es lo siguiente que construimos.</p>
      </section>
      <div className="a-grid g2 a-sec" style={{ marginTop: 20 }}>
        {FEATS.map((f) => {
          const v = !!s.votos[f.id];
          return (
            <article key={f.id} className="a-card a-feat">
              {f.beta && <Pill tone="lima">Beta</Pill>}
              <h2 className="a-h2" style={{ marginTop: f.beta ? 12 : 0 }}>
                {f.t}
              </h2>
              <p className="a-lead">{f.d}</p>
              <div className="vote">
                <span className="dim">
                  <b style={{ color: "var(--ink)" }}>{f.n + (v ? 1 : 0)}</b> lo quieren
                </span>
                <button type="button" className={`a-btn ${v ? "" : "ghost"}`} aria-pressed={v} onClick={() => (fuera ? pedirCuenta({ motivo: "voto", modo: "crear" }) : acciones.votar(f.id))}>
                  {v ? (
                    <>
                      <Icon n="check" size={18} /> Apuntado
                    </>
                  ) : f.beta ? (
                    "Apúntame a la beta"
                  ) : (
                    "Lo quiero"
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
      <Ejemplo>Contadores de ejemplo</Ejemplo>
    </>
  );
}

export default function Page() {
  return (
    <Ready>
      <Proximamente />
    </Ready>
  );
}
