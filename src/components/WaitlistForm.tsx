"use client";

import { useActionState } from "react";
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

export function WaitlistForm({ camino, id }: { camino: "primera" | "siguiente"; id: string }) {
  const [state, formAction, pending] = useActionState(
    (prev: WaitlistState, formData: FormData) => {
      formData.set("origen", detectOrigen());
      return joinWaitlist(prev, formData);
    },
    initialState,
  );

  if (state.status === "ok") {
    return (
      <p role="status" style={{ fontSize: 18, color: "var(--lima)", fontWeight: 700 }}>
        Estás dentro. Te escribimos el domingo 20 con tu acceso.
      </p>
    );
  }

  return (
    <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%", maxWidth: 560 }}>
      <input type="hidden" name="camino" value={camino} />
      <div className="form">
        <label htmlFor={`${id}-email`} className="sr-only">
          Tu email
        </label>
        <input id={`${id}-email`} type="email" name="email" required autoComplete="email" placeholder="tu@email.com" />
        <button type="submit" className="cta" disabled={pending}>
          {pending ? "Apuntando…" : "Únete a la lista"}
        </button>
      </div>
      <label className="consent">
        <input type="checkbox" name="consent" required />
        <span>
          Acepto recibir emails de Gen Hybrid y la <Link href="/privacidad">política de privacidad</Link>.
        </span>
      </label>
      {state.status === "error" && (
        <p role="alert" style={{ fontSize: 14, color: "#F26560" }}>
          {state.message}
        </p>
      )}
    </form>
  );
}
