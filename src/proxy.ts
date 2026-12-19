import { NextResponse, type NextRequest } from "next/server";
import { LANZAMIENTO } from "@/lib/lanzamiento";

/**
 * La webapp (/app) no se abre en producción hasta el lanzamiento: hasta entonces redirige a la landing.
 * En las vistas previas de Vercel y en local se puede recorrer entera.
 * A la hora del lanzamiento se abre sola, sin desplegar nada.
 */
export function proxy(request: NextRequest) {
  if (process.env.VERCEL_ENV === "production" && Date.now() < LANZAMIENTO) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/app", "/app/:path*"],
};
