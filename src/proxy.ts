import { NextResponse, type NextRequest } from "next/server";
import { LANZAMIENTO } from "@/lib/lanzamiento";

/**
 * La landing está oculta: genhybrid.app lleva directo a la webapp. El código de la landing se queda
 * para usarla más adelante como web de información. Para volver a enseñarla, pon esto en true.
 * Mientras tanto se puede ver añadiendo ?ver=landing (por ejemplo genhybrid.app/?ver=landing).
 */
const LANDING_VISIBLE = false;
const LANDING = ["/", "/primera", "/siguiente"];

/**
 * La webapp (/app) no se abre en producción hasta el lanzamiento: hasta entonces redirige a la landing.
 * En las vistas previas de Vercel y en local se puede recorrer entera.
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const abierta = process.env.VERCEL_ENV !== "production" || Date.now() >= LANZAMIENTO;

  if (LANDING.includes(pathname)) {
    if (LANDING_VISIBLE || !abierta || searchParams.get("ver") === "landing") return NextResponse.next();
    // Conserva la query: los enlaces de los correos de la cuenta llevan ?token_hash=…
    const destino = new URL("/app", request.url);
    destino.search = request.nextUrl.search;
    return NextResponse.redirect(destino);
  }
  if (!abierta) return NextResponse.redirect(new URL("/", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/primera", "/siguiente", "/app", "/app/:path*"],
};
