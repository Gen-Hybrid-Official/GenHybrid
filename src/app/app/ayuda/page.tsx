import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/app/Icon";
import { Instalar } from "@/components/app/Instalar";

export const metadata: Metadata = { title: "Preguntas frecuentes" };

const FAQ: [string, React.ReactNode][] = [
  [
    "¿Qué es Gen Hybrid?",
    "La app que te acompaña a tu siguiente carrera híbrida: HYROX, HYATLON, DEKA o ATHX. Descubres de qué partes, entrenas lo que te falta y llegas a la salida con gente que va a tu misma prueba.",
  ],
  ["¿Cuánto cuesta?", "Nada. Gen Hybrid es gratis."],
  [
    "¿Qué es el test de Origen?",
    "Un test de 2 minutos sobre cómo entrenas. Sale tu gen dominante (Viento, Agua, Tierra o Fuego), cómo están los otros tres y qué carrera encaja contigo. Es una orientación para elegir carrera, no una evaluación médica.",
  ],
  [
    "¿Qué es cada gen?",
    "Viento es la carrera. Agua, los ergómetros: SkiErg, remo y airbike. Tierra, la resistencia: wall balls, zancadas, burpees y farmer carry. Fuego, los trineos: push y pull. Con los cuatro encendidos eres Gen H.",
  ],
  [
    "¿Qué es La Forja?",
    "El reto de Navidad: del 21 de diciembre al 6 de enero, 10 retos para encender tus cuatro genes. Te tocan más retos del gen que más lo necesita, y uno de tu gen dominante para lucirte.",
  ],
  [
    "¿Me podéis avisar de mi reto diario?",
    "Sí. En tu perfil, pulsa Activar avisos: te llega uno al día, a las 19:00, solo mientras dure La Forja. En iPhone hace falta tener la app instalada en la pantalla de inicio. Los quitas cuando quieras desde el mismo sitio.",
  ],
  [
    "¿De dónde salen las fechas de las carreras?",
    "De las webs oficiales de cada organizador. En cada carrera tienes el enlace a su web para inscribirte.",
  ],
  [
    "¿Cómo funciona la sala de una carrera?",
    "Ves quién va, desde dónde y qué busca: pareja, relevo, compañía de viaje o alojamiento. El contacto se abre solo si los dos aceptáis: entonces cada uno ve el Instagram del otro. Tu número de teléfono nunca se comparte.",
  ],
  [
    "¿Por qué tengo que crear una cuenta?",
    "Para guardar tu gen, tu cromo y tus retos, y para que solo tú puedas verlos y cambiarlos.",
  ],
  [
    "Tengo otra duda o una idea",
    <>
      Escríbenos a{" "}
      <a href="mailto:genhybrid.official@gmail.com" className="a-inline">
        genhybrid.official@gmail.com
      </a>{" "}
      o por Instagram a{" "}
      <a href="https://instagram.com/genhybrid.official" className="a-inline" target="_blank" rel="noopener noreferrer">
        @genhybrid.official
      </a>
      . Te leemos todo.
    </>,
  ],
];

export default function Ayuda() {
  return (
    <>
      <section className="a-head" aria-labelledby="h-ayuda">
        <p className="mono a-kick">Ayuda</p>
        <h1 id="h-ayuda" className="a-h1">
          Preguntas <em>frecuentes</em>
        </h1>
      </section>

      <div className="a-faq">
        {FAQ.map(([q, a]) => (
          <details key={q} className="a-faq-q">
            <summary>
              {q}
              <Icon n="flecha" size={18} />
            </summary>
            <p className="a-lead">{a}</p>
          </details>
        ))}
      </div>

      <section className="a-sec" id="instalar" aria-labelledby="h-guia">
        <h2 id="h-guia" className="a-h2">
          Instala la app <em>en tu móvil</em>
        </h2>
        <p className="a-lead">Se queda en tu pantalla de inicio y se abre a pantalla completa, como cualquier app. No hace falta tienda de apps.</p>
        <div className="a-grid g2" style={{ marginTop: 16 }}>
          <div className="a-card">
            <h3 className="a-h3">iPhone (Safari)</h3>
            <ol className="a-pasos">
              <li>
                Abre <b>genhybrid.app/app</b> en Safari.
              </li>
              <li>
                Pulsa <b>Compartir</b> <Icon n="compartir" size={16} /> abajo en la barra.
              </li>
              <li>
                Baja y elige <b>Añadir a pantalla de inicio</b>.
              </li>
              <li>
                Pulsa <b>Añadir</b> y ábrela desde el icono.
              </li>
            </ol>
          </div>
          <div className="a-card">
            <h3 className="a-h3">Android (Chrome)</h3>
            <ol className="a-pasos">
              <li>
                Abre <b>genhybrid.app/app</b> en Chrome.
              </li>
              <li>
                Pulsa <b>Instalar</b> en el aviso que sale abajo, o en el menú <b>⋮</b> elige <b>Instalar app</b>.
              </li>
              <li>Ábrela desde el icono de tu pantalla de inicio.</li>
            </ol>
          </div>
        </div>
        <div style={{ marginTop: 16 }}>
          <Instalar soloBoton />
        </div>
      </section>

      <Link href="/app" className="a-link" style={{ marginTop: 24 }}>
        <Icon n="atras" size={18} /> Volver al inicio
      </Link>
    </>
  );
}
