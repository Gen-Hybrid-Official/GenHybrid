"use client";

import { useState } from "react";
import { GEN } from "@/components/landing/data";
import { Icon } from "@/components/app/Icon";
import { Chips, Sheet, genStyle } from "@/components/app/ui";
import { GEN_EJERCICIOS, LDUR, LFEEL, LTYPES, SPECIAL, TIPO_GEN, type TipoEntreno } from "@/lib/app/data";
import { corta, dkey, enCien, fdia, genDeEntreno, progreso } from "@/lib/app/logic";
import { acciones, useApp, type Entreno } from "@/lib/app/store";

/** Hoja de registro de un entreno: día, tipo (es un reto de su gen), duración y sensación. */
export function LogSheet({ open, onClose, idx, onSaved }: { open: boolean; onClose: () => void; idx: number; onSaved: (entrenos: Pick<Entreno, "dia" | "gen">[]) => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Registrar entreno">
      <LogForm key={String(open)} idx={idx} onClose={onClose} onSaved={onSaved} />
    </Sheet>
  );
}

function LogForm({ idx, onClose, onSaved }: { idx: number; onClose: () => void; onSaved: (entrenos: Pick<Entreno, "dia" | "gen">[]) => void }) {
  const s = useApp();
  const [dia, setDia] = useState(dkey(fdia(idx)));
  const [tipo, setTipo] = useState<TipoEntreno | null>(null);
  const [dur, setDur] = useState<string | null>(null);
  const [sens, setSens] = useState<string | null>(null);
  const [foto, setFoto] = useState(false);
  const sp = SPECIAL[dia];
  const tipos = LTYPES.filter((t) => t !== "Reto del día" || sp);
  const antes = progreso(s.resultado, s.entrenos);
  const gen = tipo ? genDeEntreno(tipo, antes) : null;
  // Cómo quedaría La Forja con este entreno
  const luego = gen ? progreso(s.resultado, [...s.entrenos, { dia, gen }]) : antes;
  const cuenta = luego.total > antes.total;
  const ok = tipo && dur && sens && gen;

  const guardar = () => {
    if (!ok) return;
    const e: Omit<Entreno, "id"> = { dia, tipo, gen, duracion: dur, sensacion: sens, foto };
    acciones.registrarEntreno(e);
    onSaved([...s.entrenos, e]);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        guardar();
      }}
    >
      <label className="a-field">
        <span>Día</span>
        <select
          className="a-input"
          value={dia}
          onChange={(e) => {
            setDia(e.target.value);
            if (tipo === "Reto del día" && !SPECIAL[e.target.value]) setTipo(null);
          }}
        >
          {Array.from({ length: idx + 1 }, (_, i) => idx - i).map((i) => {
            const k = dkey(fdia(i));
            return (
              <option key={k} value={k}>
                {i === idx ? "Hoy, " : ""}
                {corta(fdia(i))}
                {SPECIAL[k] ? ` · ${SPECIAL[k][0]}` : ""}
              </option>
            );
          })}
        </select>
      </label>
      {sp && <p className="a-note">Reto del día: {sp[1]}</p>}

      <p className="a-lab" id="l-tipo">
        Qué has hecho
      </p>
      <Chips label="Qué has hecho" options={tipos} value={tipo} onChange={setTipo} gen={(t) => TIPO_GEN[t] ?? undefined} />
      {gen && (
        <p className="a-note" style={genStyle(gen)} aria-live="polite">
          {TIPO_GEN[tipo!] ? `${GEN_EJERCICIOS[gen]}. ` : "Va para el gen que más lo necesita. "}
          {cuenta ? (
            <>
              Reto {luego.hechos[gen]} de {luego.retos[gen]} de <b style={{ color: "var(--k)" }}>{GEN[gen].nombre}</b>
              {luego.niveles[gen] > antes.niveles[gen] && `: sube de ${enCien(antes.niveles[gen])} a ${enCien(luego.niveles[gen])}`}.
            </>
          ) : antes.hechos[gen] >= antes.retos[gen] ? (
            <>
              Ya has hecho tus retos de <b style={{ color: "var(--k)" }}>{GEN[gen].nombre}</b>. Lo guardamos, pero para avanzar toca otro gen.
            </>
          ) : (
            "Ese día ya cuenta un reto. Lo guardamos, pero suma uno al día."
          )}
        </p>
      )}

      <p className="a-lab">Cuánto</p>
      <Chips label="Cuánto" options={LDUR} value={dur as (typeof LDUR)[number] | null} onChange={setDur} />
      <p className="a-lab">Cómo fue</p>
      <Chips label="Cómo fue" options={LFEEL} value={sens as (typeof LFEEL)[number] | null} onChange={setSens} />

      <p className="a-lab">Foto (opcional): reloj, Strava o la pizarra del WOD</p>
      <label className="a-file">
        <Icon n="camara" size={18} />
        {foto ? "Foto adjunta" : "Añadir foto"}
        <input type="file" accept="image/*" onChange={(e) => setFoto(!!e.target.files?.length)} />
      </label>
      <div className="a-soon" style={{ marginTop: 14 }}>
        <Icon n="rayo" size={18} />
        <span>
          <b>Muy pronto:</b> leeremos tu foto y rellenaremos esto por ti. Y podrás conectar Strava.
        </span>
      </div>

      <div className="a-row">
        <button type="button" className="a-btn ghost" onClick={onClose}>
          Cancelar
        </button>
        <button type="submit" className="a-btn" disabled={!ok}>
          Guardar entreno
        </button>
      </div>
    </form>
  );
}
