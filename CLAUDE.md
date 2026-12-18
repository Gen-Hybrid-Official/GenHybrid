# Gen Hybrid

## Qué es
La app que te acompaña a tu siguiente carrera híbrida.
Para gente que entrena (gimnasio, box, running) y quiere hacer su primera carrera híbrida en España (HYROX, DEKA, HYATLON, ATHX), y en segundo lugar para quien ya ha competido y quiere mejorar.
Tres pasos: Origen (test de 2 minutos que descubre tu gen dominante), La Forja (10 retos cortos para encender los otros genes) y Batalla (eliges tu carrera y llegas preparado, con gente que va a la misma prueba).
Los cuatro genes: Viento (carrera), Agua (cardio en máquina), Tierra (resistencia), Fuego (fuerza). Encenderlos todos = Gen H.

## Marca
- Nombre: siempre "Gen Hybrid". Claim: "Naciste de un elemento. Fórjate híbrido."
- Tono épico pero cercano, frases cortas, tuteo, sin jerga de élite.
- Colores: fondo #0A0A0A, texto #F5F5F2, lima #C8F03C, superficie #1C1E20, banda #121314. Viento #B8BEC6, Agua #4A90EA (texto #6AA6F0), Tierra #D06A3E (texto #E07A4E), Fuego #EF4A44 (texto #F26560).
- Tipografías: Archivo Expanded (titulares y texto, `font-stretch: 125%`), JetBrains Mono para datos (`.mono`) y las palabras clave en lima (`<em>`): solo el titular del hero (`.h-claim`) lleva Lemon Tuesday minúscula; en el resto de titulares y textos (landing y webapp), la misma letra del texto (Archivo) en lima, para que se lea bien y no se corte. Se cargan en `src/app/layout.tsx`.
- Cada gen tiene su cromo (`src/components/landing/Cromo.tsx`) y su símbolo como insignia: Viento = octaedro, Agua = icosaedro, Tierra = cubo, Fuego = tetraedro (`Badge.tsx`). El cromo se reutilizará en el perfil con la foto del usuario.
- Logo (`src/components/Logo.tsx`): GEN en Archivo Expanded + isotipo cuboctaedro lima (`HybridMark.tsx`) + «hybrid» en minúscula, lima, en Lemon Tuesday (SIL OFL, `src/app/fonts/`). Proporciones (en unidades del tamaño de GEN): icono 1em centrado en las mayúsculas, «hybrid» a 1,2em sobre la línea base de GEN, huecos de ~.15em. Versiones: en línea «GEN ⬡ hybrid» (cabecera y pie, 20 px), desplazada con «hybrid» debajo (piezas grandes) y corta «G ⬡ h» (móvil, avatar). Favicon e icono de app: solo el cuboctaedro.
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

## Dónde está cada cosa
- plan.md: tareas y decisiones
- src/app: landing (`/`, `/primera`, `/siguiente`, `/privacidad`) y la acción de la lista de espera (`actions.ts`)
- supabase/migrations: cambios de base de datos
- .env.example: variables de entorno necesarias (sin valores)

@AGENTS.md
