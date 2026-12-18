import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const boska = localFont({
  src: [
    { path: "./fonts/Boska-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Boska-Italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-boska",
  display: "swap",
});

const satoshi = localFont({
  src: [
    { path: "./fonts/Satoshi-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Satoshi-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Satoshi-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-satoshi",
  display: "swap",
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
    <html lang="es" className={`${boska.variable} ${satoshi.variable}`}>
      <body>{children}</body>
    </html>
  );
}
