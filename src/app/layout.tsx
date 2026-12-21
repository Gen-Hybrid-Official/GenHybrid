import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono, Martian_Mono } from "next/font/google";
import "./globals.css";
import { CromoPop } from "@/components/CromoPop";
import { Analytics } from "@vercel/analytics/next";

// Archivo con eje de anchura: font-stretch 125% = Archivo Expanded
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

// Mono para datos
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

// Martian Mono ancha (eje wdth a 112,5 %): solo «HYBRID» del logo
const martian = Martian_Mono({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-martian",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Gen Hybrid · La app que te acompaña a tu siguiente carrera híbrida",
  description:
    "Descubre tu gen dominante, enciende los cuatro en La Forja y llega preparado a tu carrera híbrida. Lanzamiento el domingo 20 de diciembre a las 16:00, acceso gratis.",
  // Instalada en la pantalla de inicio del iPhone: pantalla completa, con su nombre y barra de estado negra
  appleWebApp: { capable: true, title: "Gen Hybrid", statusBarStyle: "black" },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${archivo.variable} ${mono.variable} ${martian.variable}`}>
      <body>
        <CromoPop />{children}
        {/* Vercel Web Analytics: visitas sin cookies, solo cuenta en producción */}
        <Analytics /></body>
    </html>
  );
}
