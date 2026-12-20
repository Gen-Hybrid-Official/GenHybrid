# Gen Hybrid

## Qué es
La app que te acompaña a tu siguiente carrera híbrida.
Para gente que entrena (gimnasio, box, running) y quiere hacer su primera carrera híbrida en España (HYROX, DEKA, HYATLON, ATHX), y en segundo lugar para quien ya ha competido y quiere mejorar.
Tres pasos: Origen (test de 2 minutos que descubre tu gen dominante), La Forja (10 retos cortos para encender los otros genes) y Batalla (eliges tu carrera y llegas preparado, con gente que va a la misma prueba).
Los cuatro genes: Viento (carrera), Agua (ergómetros: SkiErg, remo, airbike), Tierra (resistencia: wall balls, zancadas, burpees, farmer carry), Fuego (trineos: push y pull). Encenderlos todos = Gen H.

## Marca
- Nombre: siempre "Gen Hybrid". Claim: "Naciste de un elemento. Fórjate híbrido."
- Tono épico pero cercano, frases cortas, tuteo, sin jerga de élite.
- Colores: fondo #0A0A0A, texto #F5F5F2, lima #C8F03C, superficie #1C1E20, banda #121314. Viento #B8BEC6, Agua #4A90EA (texto #6AA6F0), Tierra #D06A3E (texto #E07A4E), Fuego #EF4A44 (texto #F26560).
- Tipografías: Archivo Expanded (titulares y texto, `font-stretch: 125%`), JetBrains Mono para datos (`.mono`) y las palabras clave en lima (`<em>`): en todos los titulares y textos (landing y webapp, hero incluido), la misma letra del texto (Archivo) en lima. Martian Mono ancha se usa solo en «HYBRID» del logo. Se cargan en `src/app/layout.tsx`.
- Cada gen tiene su cromo (`src/components/landing/Cromo.tsx`) y su símbolo como insignia: Viento = octaedro, Agua = icosaedro, Tierra = cubo, Fuego = tetraedro (`Badge.tsx`). El cromo se reutilizará en el perfil con la foto del usuario.
- Logo (`src/components/Logo.tsx`): GEN en Archivo Expanded + isotipo cuboctaedro lima (`HybridMark.tsx`) + «HYBRID» en lima, Martian Mono ancha (112,5 %) regular, no cursiva, a .86em, con la misma altura de mayúscula que GEN. Icono 1em centrado en las mayúsculas, huecos de ~.15em. Versiones: en línea «GEN ⬡ HYBRID» (cabecera y pie, 20 px), desplazada con «hybrid» debajo (piezas grandes) y corta «G ⬡ H» (móvil, avatar). Favicon e icono de app: solo el cuboctaedro.
- Botones: Archivo con la anchura de los textos (no expandida), semibold, 15 px; color según el botón.
- Sin líneas de separación en la landing. Mobile first: la primera pantalla cabe en 390×844 sin scroll. Iconos en SVG de trazo, nunca emoji.

## Stack
- Frontend: Next.js (App Router, carpeta `src/`), TypeScript, Tailwind
- Backend: Supabase (Auth, Postgres con RLS, Edge Functions). Clientes en `src/lib/supabase/`
- Pagos: Stripe | Emails: Resend | Hosting: Vercel

## Reglas
- Trabaja siempre en una rama; nunca hagas push a main.
- Todo cambio de base de datos va en una migración de Supabase (`supabase/migrations`).
- RLS activado en todas las tablas; prueba con dos usuarios.
- Ninguna clave secreta en el frontend ni en el repo; solo en variables de entorno (`.env.local`, Vercel).
- Antes de programar, propón el plan y espera confirmación.
- Textos de la interfaz en español.
- Next.js de esta versión puede diferir de lo que conoces: lee AGENTS.md y la doc en `node_modules/next/dist/docs/` antes de usar una API.

## Lista de espera: lo que no se puede romper
Al cambiar el diseño de la landing, cambia estilos y textos con libertad, pero mantén:
- El componente `<WaitlistForm camino="primera|siguiente" id="..." />` (`src/components/WaitlistForm.tsx`) dentro de cada camino. Puedes cambiar su aspecto, no su lógica.
- En el `<form>`: `action={formAction}`, el input `name="email"`, la casilla `name="consent"` con el enlace a `/privacidad`, y el campo oculto `name="camino"`.
- Los mensajes de éxito y de error (`state.status`).
- No toques `src/app/actions.ts`, `src/lib/email/welcome.ts` ni `supabase/migrations` sin avisar.
- Antes de pedir revisión: `npm run lint` y `npm run build` deben pasar, y una prueba real en la vista previa de Vercel con un email `tu+prueba@...`.
- Enlaces: producción en https://genhybrid.app (rama `main`). Web de pruebas fija en https://prueba.genhybrid.app (rama `pruebas`): sube ahí lo que haya que probar antes de publicar, además de la rama del PR.
- Las altas desde vista previa o local se guardan con `entorno` `preview` o `development`. Para borrar pruebas: `delete from waitlist where entorno <> 'production' or email like '%+prueba@%';`

## Dónde está cada cosa
- plan.md: tareas y decisiones
- docs/test-origen.md: preguntas del test de Origen (primera y siguiente carrera) y algoritmo (genes, La Forja, carrera que encaja)
- src/app: landing (`/`, `/primera`, `/siguiente`, `/privacidad`) y la acción de la lista de espera (`actions.ts`, guarda en Supabase y envía la bienvenida con `src/lib/email/welcome.ts`)
- supabase/migrations: cambios de base de datos
- .env.example: variables de entorno necesarias (sin valores)

@AGENTS.md
