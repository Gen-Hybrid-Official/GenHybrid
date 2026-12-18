"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { joinWaitlist, type WaitlistState } from "@/app/actions";

const initialState: WaitlistState = { status: "idle" };

function detectOrigen(): string {
  const params = new URLSearchParams(window.location.search);
  const utm = params.get("utm_source") || params.get("ref");
  if (utm) return utm;
  try {
    if (document.referrer) {
      const host = new URL(document.referrer).hostname;
      if (host && host !== window.location.hostname) return host;
    }
  } catch {}
  return "directo";
}

type Camino = "primera" | "siguiente";

/** Formulario de la lista de espera. Sin camino (portada), pregunta primero si es su primera o siguiente carrera. */
export function WaitlistForm({ camino, id }: { camino: Camino | null; id: string }) {
  const [elegido, setElegido] = useState<Camino | null>(camino);
  const [state, formAction, pending] = useActionState(
    (prev: WaitlistState, formData: FormData) => {
      formData.set("origen", detectOrigen());
      return joinWaitlist(prev, formData);
    },
    initialState,
  );

  if (state.status === "ok") {
    return (
      <p role="status" className="ok">
        Estás dentro. Te escribimos el domingo 20 con tu acceso.
      </p>
    );
  }

  return (
    <form action={formAction} className="wl">
      {camino ? (
        <input type="hidden" name="camino" value={camino} />
      ) : (
        <fieldset className="seg wl-camino">
          <legend className="sr-only">¿Cuál es tu experiencia?</legend>
          {(["primera", "siguiente"] as const).map((v) => (
            <label key={v} className={elegido === v ? "on" : ""}>
              <input type="radio" name="camino" value={v} required checked={elegido === v} onChange={() => setElegido(v)} />
              {v === "primera" ? "Mi primera carrera" : "Mi siguiente carrera"}
            </label>
          ))}
        </fieldset>
      )}
      <div className="field-row">
        <label htmlFor={`${id}-email`} className="sr-only">
          Tu email
        </label>
        <input id={`${id}-email`} type="email" name="email" required autoComplete="email" placeholder="tu@email.com" />
        <button type="submit" className="pill lime" disabled={pending}>
          {pending ? "Apuntando…" : "Únete a la lista"}
          <i aria-hidden="true" className="pill-ico">
            →
          </i>
        </button>
      </div>
      <label className="check">
        <input type="checkbox" name="consent" required />
        <span>
          Acepto recibir emails de Gen Hybrid y la <Link href="/privacidad">política de privacidad</Link>.
        </span>
      </label>
      {state.status === "error" && (
        <p role="alert" className="err">
          {state.message}
        </p>
      )}
    </form>
  );
}
