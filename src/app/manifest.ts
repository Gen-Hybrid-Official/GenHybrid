import type { MetadataRoute } from "next";

/** La webapp se puede instalar en la pantalla de inicio: se abre a pantalla completa, como una app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/app",
    name: "Gen Hybrid",
    short_name: "Gen Hybrid",
    description: "Descubre tu gen, enciende los cuatro en La Forja y elige tu carrera híbrida.",
    lang: "es",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0A0A0A",
    theme_color: "#0A0A0A",
    icons: [
      { src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
