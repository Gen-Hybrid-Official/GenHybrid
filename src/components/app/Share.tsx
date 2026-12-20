"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Badge, GenIcon } from "@/components/landing/Badge";
import { GEN, GENES } from "@/components/landing/data";
import { HybridMark } from "@/components/HybridMark";
import { FGOAL, type Carrera, type GenKey } from "@/lib/app/data";
import type { Niveles } from "@/lib/app/store";
import { CromoUser } from "./CromoUser";
import { Icon } from "./Icon";
import { Sheet, genStyle } from "./ui";

/** Tarjeta en formato story (9:16) para hacer captura y subirla. */
export function Story({ gen, kicker, children, foot }: { gen: GenKey | "h"; kicker: string; children: ReactNode; foot: ReactNode }) {
  const style = gen === "h" ? undefined : genStyle(gen);
  return (
    <div className={`a-story ${gen === "h" ? "genh" : ""}`} style={style}>
      <div className="a-story-top">
        <HybridMark size={24} />
        <span className="mono">{kicker}</span>
      </div>
      <div className="a-story-mid">{children}</div>
      <p className="a-story-foot">{foot}</p>
    </div>
  );
}

export function StoryGen({ gen }: { gen: GenKey }) {
  const g = GEN[gen];
  return (
    <Story gen={gen} kicker="Mi origen" foot={<>Naciste de un elemento. <em>¿Cuál es el tuyo?</em></>}>
      <div className="a-story-badge">
        <Badge k={gen} color={g.texto} />
      </div>
      <p className="mono dim">Soy</p>
      <p className="a-story-big" style={{ color: g.texto }}>
        {g.nombre}
      </p>
    </Story>
  );
}

export function StoryCarrera({ r, gen }: { r: Carrera; gen: GenKey }) {
  return (
    <Story gen={gen} kicker="Mi próxima batalla" foot={<>¿Quién de la Gen H <em>se viene?</em></>}>
      <p className="mono dim">Voy a</p>
      <p className="a-story-big sm">{r.nombre}</p>
      <p className="mono">{r.fechas}</p>
      <div className="a-story-badge sm">
        <Badge k={gen} color={GEN[gen].texto} />
      </div>
    </Story>
  );
}

export function StoryForja({ forjado, dias, dia, gen, rango, cuenta }: { forjado: boolean; dias: number; dia: number; gen: GenKey; rango: string; cuenta: Record<GenKey, number> }) {
  return (
    <Story
      gen={forjado ? "h" : gen}
      kicker={`La Forja · día ${dia}`}
      foot={forjado ? <>Gen H. <em>Forjado</em> antes de Reyes.</> : <>Me estoy forjando. <em>¿Te unes?</em></>}
    >
      <p className="a-story-big">
        {Math.min(dias, FGOAL)}/{FGOAL}
      </p>
      <p className="mono">retos · {rango}</p>
      <div className="a-story-genes">
        {GENES.map((g) => (
          <span key={g.k} style={genStyle(g.k)} className={cuenta[g.k] ? "on" : ""}>
            <GenIcon k={g.k} />
            <b className="mono">{cuenta[g.k]}</b>
          </span>
        ))}
      </div>
    </Story>
  );
}

const WEB = "https://genhybrid.app";

/** html-to-image no copia los estilos CSS de dentro de los SVG (insignias): se pasan a atributos antes de hacer la imagen. */
const PROPS_SVG = ["fill", "stroke", "opacity", "stroke-width", "stroke-dasharray", "stroke-linejoin", "stroke-linecap", "fill-opacity", "stroke-opacity"];
function fijarSvg(raiz: HTMLElement) {
  raiz.querySelectorAll("svg *").forEach((n) => {
    const cs = getComputedStyle(n);
    PROPS_SVG.forEach((k) => n.setAttribute(k, cs.getPropertyValue(k)));
  });
}

/** Texto para compartir el gen: qué te ha salido, qué significa y la invitación al test. */
export function textoGen(gen: GenKey, genH = false, papel = false) {
  if (papel) return "Sobre el papel soy Gen H en Gen Hybrid: los cuatro genes encendidos. Ahora toca demostrarlo en La Forja. ¿Te atreves? Haz el test en 2 minutos.";
  if (genH) return "Ya soy Gen H en Gen Hybrid: los cuatro genes encendidos en La Forja. ¿Te atreves? Empieza con el test de 2 minutos.";
  const g = GEN[gen];
  return `Me ha salido ${g.nombre} en Gen Hybrid. Lo mío: ${g.tag.toLowerCase()}. Naciste de un elemento. ¿Cuál es el tuyo? Haz el test en 2 minutos.`;
}

/** Póster para compartir el cromo propio: fondo con el degradado del gen, el cromo girado con su holograma y el enlace. En formato historia (9:16) para Instagram; WhatsApp también lo enseña. */
/** Foto en blanco y negro con más contraste y teñida del color del gen (lo mismo que hace el CSS del cromo). */
async function tenir(src: string, color: string): Promise<string> {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  await img.decode();
  const max = 900;
  const e = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * e);
  c.height = Math.round(img.naturalHeight * e);
  const x = c.getContext("2d")!;
  x.drawImage(img, 0, 0, c.width, c.height);
  const d = x.getImageData(0, 0, c.width, c.height);
  const p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    let g = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
    g = Math.max(0, Math.min(255, (g - 128) * 1.15 + 128));
    p[i] = p[i + 1] = p[i + 2] = g;
  }
  x.putImageData(d, 0, 0);
  x.globalCompositeOperation = "color";
  x.globalAlpha = 0.75;
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  // Un poco más oscuro, como el cromo en pantalla
  x.globalCompositeOperation = "multiply";
  x.globalAlpha = 0.45;
  x.fillRect(0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.9);
}

export function PosterCromo({ gen, niveles, foto, fotoPos, ejemplo, alias, genH = false, etiqueta }: { gen: GenKey; niveles?: Niveles | null; foto?: string; fotoPos?: string; ejemplo?: boolean; alias?: string; genH?: boolean; etiqueta?: string }) {
  // El póster se maqueta siempre a 360 × 640 (así el cromo sale igual en la imagen) y en pantalla se escala a lo que quepa
  const caja = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.75);
  // La foto se tiñe del color del gen en un canvas: Safari no respeta los modos de fusión al hacer la imagen
  const [tenida, setTenida] = useState<string | undefined>(undefined);
  useEffect(() => {
    if (!foto) return;
    let vivo = true;
    tenir(foto, GEN[gen].color).then((u) => vivo && setTenida(u)).catch(() => {});
    return () => {
      vivo = false;
    };
  }, [foto, gen]);
  useEffect(() => {
    const c = caja.current;
    if (!c) return;
    const ro = new ResizeObserver(() => setK(c.clientWidth / 360));
    ro.observe(c);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={caja} className="a-poster-caja" style={{ height: `${640 * k}px` }}>
      <div data-captura data-listo={!foto || tenida ? "si" : "no"} className={`a-poster ${genH ? "genh" : ""}`} style={{ ...genStyle(gen), transform: `scale(${k})` }}>
        <div className="a-poster-top">
          <HybridMark size={26} />
          <span className="mono">Gen Hybrid</span>
        </div>
        <div className="a-poster-cromo">
          <CromoUser gen={gen} niveles={niveles} foto={tenida ?? foto} fotoPos={fotoPos} ejemplo={ejemplo} alias={alias} genH={genH} etiqueta={etiqueta} brillo />
        </div>
        <p className="a-poster-foot">
          Naciste de un elemento. <em>¿Cuál es el tuyo?</em>
          <span className="mono">genhybrid.app · @genhybrid.official</span>
        </p>
      </div>
    </div>
  );
}

/**
 * Hoja de compartir: la tarjeta se convierte en imagen al abrir la hoja y se comparte con el texto y el enlace.
 * La imagen se prepara antes de pulsar porque Safari solo deja compartir justo al tocar el botón.
 * - Móvil: abre el menú del sistema (WhatsApp, Instagram…) con la imagen.
 * - Ordenador o sin menú: «Guardar imagen» la descarga y «Copiar texto» copia el mensaje con el enlace.
 */
export function ShareSheet({ open, onClose, texto, children }: { open: boolean; onClose: () => void; texto: string; children: ReactNode }) {
  const [msg, setMsg] = useState("");
  const [img, setImg] = useState<File | null>(null);
  const tarjeta = useRef<HTMLDivElement>(null);
  const mensaje = `${texto}\n${WEB}`;

  useEffect(() => {
    if (!open) return;
    let vivo = true;
    // Espera a que la hoja se pinte (y carguen fuentes y foto) antes de hacer la imagen
    const t = setTimeout(async () => {
      const el = (tarjeta.current?.querySelector("[data-captura]") ?? tarjeta.current?.firstElementChild) as HTMLElement | null;
      if (!el) return;
      try {
        await document.fonts.ready;
        // Espera a que el póster tenga la foto teñida (máx. 3 s)
        for (let n = 0; n < 30 && el.getAttribute("data-listo") === "no"; n++) await new Promise((r) => setTimeout(r, 100));
        await Promise.all([...el.querySelectorAll("img")].map((i) => i.decode().catch(() => {})));
        fijarSvg(el);
        const { toBlob } = await import("html-to-image");
        // Medidas fijas y sin márgenes ni giros: Safari del iPhone colocaba la tarjeta desplazada abajo a la derecha
        const opciones = {
          pixelRatio: 3,
          cacheBust: true,
          backgroundColor: "#0A0A0A",
          width: el.offsetWidth,
          height: el.offsetHeight,
          style: { margin: "0", transform: "none", rotate: "none", scale: "none", animation: "none", position: "static", inset: "auto" },
        };
        // En Safari la primera pasada suele salir sin fotos ni fuentes: se hace dos veces
        if (/iphone|ipad|ipod|safari/i.test(navigator.userAgent) && !/chrome|android/i.test(navigator.userAgent)) await toBlob(el, opciones).catch(() => null);
        const blob = await toBlob(el, opciones);
        if (vivo && blob) setImg(new File([blob], `gen-hybrid-${Date.now()}.png`, { type: "image/png" }));
      } catch {
        /* sin imagen: se comparte solo el texto */
      }
    }, 350);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [open, texto]);

  const cerrar = () => {
    setMsg("");
    setImg(null);
    onClose();
  };

  const conImagen = !!img && typeof navigator !== "undefined" && !!navigator.canShare?.({ files: [img] });
  const puedeCompartir = typeof navigator !== "undefined" && "share" in navigator;

  const compartir = () => {
    const datos: ShareData = conImagen ? { files: [img!], text: mensaje } : { text: texto, url: WEB };
    navigator.share(datos).catch(() => {});
  };

  const guardar = () => {
    if (!img) return;
    const url = URL.createObjectURL(img);
    const a = document.createElement("a");
    a.href = url;
    a.download = img.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMsg("Imagen guardada. Súbela a tus stories o mándala por WhatsApp.");
  };

  return (
    <Sheet open={open} onClose={cerrar} title="Compartir">
      <div className="a-share">
        <div ref={tarjeta} className="a-share-card">
          {children}
        </div>
        <div className="a-row">
          {puedeCompartir ? (
            <button type="button" className="a-btn" onClick={compartir}>
              <Icon n="compartir" size={18} />
              Compartir
            </button>
          ) : (
            <button type="button" className="a-btn" onClick={guardar} disabled={!img}>
              {img ? "Guardar imagen" : "Preparando imagen…"}
            </button>
          )}
          <button
            type="button"
            className="a-btn ghost"
            onClick={() =>
              navigator.clipboard?.writeText(mensaje).then(
                () => setMsg("Texto copiado, con el enlace."),
                () => setMsg("No se pudo copiar."),
              )
            }
          >
            Copiar texto
          </button>
        </div>
        {puedeCompartir && img && (
          <button type="button" className="a-link" onClick={guardar}>
            Guardar imagen
          </button>
        )}
        <p className="a-note" role="status">
          {msg || (img ? "Se comparte la tarjeta con el texto y el enlace." : "Preparando la imagen de tu tarjeta…")}
        </p>
      </div>
    </Sheet>
  );
}
