import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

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

// Boska cursiva: solo palabras clave, en color
const boska = localFont({
  src: [{ path: "./fonts/Boska-Italic.woff2", weight: "400", style: "italic" }],
  variable: "--font-boska",
  display: "swap",
});

// Lemon Tuesday (SIL OFL, licencia en ./fonts/LemonTuesday-OFL.txt): solo para «hybrid» en el logo
const lemon = localFont({
  src: [{ path: "./fonts/LemonTuesday.otf", weight: "500", style: "normal" }],
  variable: "--font-lemon",
  display: "block",
});

export const metadata: Metadata = {
  title: "Gen Hybrid · La app que te acompaña a tu siguiente carrera híbrida",
  description:
    "Descubre tu gen dominante, enciende los cuatro en La Forja y llega preparado a tu carrera híbrida. Lanzamiento el domingo 20 de diciembre, acceso gratis.",
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${archivo.variable} ${mono.variable} ${boska.variable} ${lemon.variable}`}>
      <body>{children}</body>
    </html>
  );
}
