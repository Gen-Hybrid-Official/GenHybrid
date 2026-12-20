"use client";

/**
 * Cuenta de la webapp: correo y contraseña con Supabase Auth.
 *
 * - La contraseña solo viaja a Supabase: aquí nunca se guarda.
 * - Sin claves de Supabase y solo en desarrollo, la cuenta es simulada (ver `DEMO`) para poder probar las pantallas.
 * - Los datos (test, entrenos…) siguen en el navegador, separados por cuenta (ver `cambiarCuenta` en store.ts).
 */
import { useSyncExternalStore } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { cambiarCuenta, olvidarCuenta, reservar, testPendiente } from "./store";

const HAY_SUPABASE = !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
/** Cuenta simulada: solo en desarrollo y sin claves. Nunca en producción. */
export const DEMO = !HAY_SUPABASE && process.env.NODE_ENV === "development";
const DEMO_KEY = "genhybrid-demo-cuenta";

export type Sesion =
  | { estado: "cargando" | "fuera"; email: null; recuperando: false }
  | { estado: "dentro"; email: string; /** Viene del email de «he olvidado mi contraseña» */ recuperando: boolean };

const CARGANDO: Sesion = { estado: "cargando", email: null, recuperando: false };
const FUERA: Sesion = { estado: "fuera", email: null, recuperando: false };

let sesion: Sesion = CARGANDO;
let cliente: SupabaseClient | null = null;
let iniciado = false;
/** Un enlace del correo (cambiar contraseña o activar cuenta) ya no vale: caducado o ya usado */
let enlaceCaducado: null | "recovery" | "email" = null;
export const enlaceCaducadoTipo = () => enlaceCaducado;
const listeners = new Set<() => void>();

function poner(id: string | null, email: string, recuperando = false, testDelRegistro?: unknown) {
  cambiarCuenta(id, email, testDelRegistro);
  sesion = id ? { estado: "dentro", email, recuperando } : FUERA;
  listeners.forEach((l) => l());
}

function iniciar() {
  if (iniciado) return;
  iniciado = true;
  if (DEMO) {
    const email = localStorage.getItem(DEMO_KEY);
    poner(email ? `demo:${email}` : null, email ?? "");
    return;
  }
  if (!HAY_SUPABASE) {
    poner(null, "");
    return;
  }
  cliente = createClient();
  // Enlaces del correo con token_hash (cambiar contraseña y activar cuenta): funcionan aunque se abran en otro navegador
  // (el ?code= de Supabase solo vale en el navegador que lo pidió; en iPhone la app instalada, Safari y el navegador de Instagram no comparten nada).
  const q = new URLSearchParams(location.search);
  const token = q.get("token_hash");
  const tipo = q.get("type");
  let porEnlace = !!token && tipo === "recovery";
  let activando = !!token && (tipo === "email" || tipo === "signup");
  // El primer aviso (INITIAL_SESSION) llega al leer la sesión guardada o el enlace del email.
  cliente.auth.onAuthStateChange((evento, s) => {
    if (evento === "USER_UPDATED") porEnlace = false;
    const sigue = sesion.estado === "dentro" && sesion.recuperando && evento !== "USER_UPDATED";
    // Cuenta recién activada desde otro navegador: el test hecho antes de registrarse viaja en los datos de la cuenta
    const test = activando && evento === "SIGNED_IN" ? s?.user.user_metadata?.test : undefined;
    poner(s?.user.id ?? null, s?.user.email ?? "", evento === "PASSWORD_RECOVERY" || (!!s && (sigue || (porEnlace && evento === "SIGNED_IN"))), test);
  });
  if (token && (porEnlace || activando)) {
    q.delete("token_hash");
    q.delete("type");
    history.replaceState(null, "", `${location.pathname}${q.size ? `?${q}` : ""}${location.hash}`);
    const t = porEnlace ? "recovery" : "email";
    cliente.auth.verifyOtp({ token_hash: token, type: t }).then(({ error }) => {
      porEnlace = false;
      activando = false;
      if (error) {
        enlaceCaducado = t;
        listeners.forEach((l) => l());
      }
    });
  }
  // Si la red no responde, se puede navegar sin cuenta mientras tanto.
  window.setTimeout(() => {
    if (sesion.estado === "cargando") poner(null, "");
  }, 5000);
}

function subscribe(l: () => void) {
  listeners.add(l);
  iniciar();
  return () => {
    listeners.delete(l);
  };
}

export function useSesion(): Sesion {
  return useSyncExternalStore(subscribe, () => sesion, () => CARGANDO);
}

/* ---------- Acciones ---------- */
export type Respuesta = { ok: true; confirmar?: boolean } | { ok: false; error: string };

const ERRORES: Record<string, string> = {
  invalid_credentials: "El correo o la contraseña no coinciden.",
  email_not_confirmed: "Confirma tu correo primero: te enviamos un enlace al registrarte.",
  user_already_exists: "Ya hay una cuenta con ese correo. Prueba a entrar.",
  email_exists: "Ya hay una cuenta con ese correo. Prueba a entrar.",
  weak_password: "Esa contraseña es fácil de adivinar. Prueba con una más larga.",
  same_password: "Elige una contraseña distinta de la anterior.",
  email_address_invalid: "Revisa el correo: no parece válido.",
  over_email_send_rate_limit: "Hemos enviado demasiados correos. Prueba dentro de un rato.",
  over_request_rate_limit: "Demasiados intentos. Espera un minuto y prueba otra vez.",
  signup_disabled: "El registro aún no está abierto.",
  email_provider_disabled: "El registro aún no está abierto.",
};
const fallo = (e: { code?: string } | null): Respuesta => ({
  ok: false,
  error: ERRORES[e?.code ?? ""] ?? "No hemos podido conectar. Prueba otra vez en un momento.",
});
const CERRADO: Respuesta = { ok: false, error: "El registro aún no está abierto." };

function demo(email: string): Respuesta {
  localStorage.setItem(DEMO_KEY, email);
  poner(`demo:${email}`, email);
  return { ok: true };
}

/** `vuelta`: pantalla a la que lleva el enlace de confirmación. */
export async function crearCuenta(email: string, password: string, vuelta = "/app/bienvenida"): Promise<Respuesta> {
  if (DEMO) return demo(email);
  if (!cliente) return CERRADO;
  const { data, error } = await cliente.auth.signUp({
    email,
    password,
    // El test hecho sin cuenta va también en los datos de la cuenta, por si el correo se abre en otro navegador
    options: { emailRedirectTo: `${location.origin}${vuelta}`, data: testPendiente() ? { test: testPendiente() } : undefined },
  });
  if (error) return fallo(error);
  // Sin sesión: el proyecto pide confirmar el correo antes de entrar.
  if (!data.session) reservar(email);
  return { ok: true, confirmar: !data.session };
}

export async function entrar(email: string, password: string): Promise<Respuesta> {
  if (DEMO) return demo(email);
  if (!cliente) return CERRADO;
  const { error } = await cliente.auth.signInWithPassword({ email, password });
  return error ? fallo(error) : { ok: true };
}

export async function recuperar(email: string): Promise<Respuesta> {
  if (DEMO) return { ok: true };
  if (!cliente) return CERRADO;
  const { error } = await cliente.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/app/perfil` });
  return error ? fallo(error) : { ok: true };
}

export async function cambiarPassword(password: string): Promise<Respuesta> {
  if (!cliente) return CERRADO;
  const { error } = await cliente.auth.updateUser({ password });
  return error ? fallo(error) : { ok: true };
}

/** Cambia el correo: Supabase manda un enlace de confirmación a la dirección nueva. */
export async function cambiarEmail(email: string): Promise<Respuesta> {
  if (DEMO) return { ok: true };
  if (!cliente) return CERRADO;
  const { error } = await cliente.auth.updateUser({ email }, { emailRedirectTo: `${location.origin}/app/perfil` });
  return error ? fallo(error) : { ok: true };
}

/** Borra la cuenta y todos sus datos (función borrar_mi_cuenta en Supabase) y la copia de este navegador. */
export async function borrarCuenta(): Promise<Respuesta> {
  if (DEMO) {
    await salir();
    return { ok: true };
  }
  if (!cliente) return CERRADO;
  const { data } = await cliente.auth.getUser();
  const { error } = await cliente.rpc("borrar_mi_cuenta");
  if (error) return fallo(error);
  if (data.user) olvidarCuenta(data.user.id);
  await cliente.auth.signOut({ scope: "local" });
  return { ok: true };
}

export async function salir() {
  if (DEMO) {
    localStorage.removeItem(DEMO_KEY);
    poner(null, "");
    return;
  }
  await cliente?.auth.signOut({ scope: "local" });
}

/* ---------- Ventana de registro ---------- */
export type Motivo = "origen" | "forja" | "batalla" | "perfil" | "voto";
export type Peticion = { motivo: Motivo; destino?: string; modo: "crear" | "entrar" } | null;

let peticion: Peticion = null;
const oyentes = new Set<() => void>();

export function pedirCuenta(p: Peticion) {
  peticion = p;
  oyentes.forEach((l) => l());
}

export function usePeticion(): Peticion {
  return useSyncExternalStore(
    (l) => {
      oyentes.add(l);
      return () => {
        oyentes.delete(l);
      };
    },
    () => peticion,
    () => null,
  );
}
