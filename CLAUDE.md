# Gen Hybrid

## Qué es
La app que te acompaña a tu siguiente carrera híbrida.
Para gente que entrena (gimnasio, box, running) y quiere hacer su primera carrera híbrida en España (HYROX, DEKA, HYATLON, ATHX), y en segundo lugar para quien ya ha competido y quiere mejorar.
Tres pasos: Origen (test de 2 minutos que descubre tu gen dominante), La Forja (10 retos cortos para encender los otros genes) y Batalla (eliges tu carrera y llegas preparado, con gente que va a la misma prueba).
Los cuatro genes: Viento (carrera), Agua (cardio en máquina), Tierra (resistencia), Fuego (fuerza). Encenderlos todos = Gen H.

## Marca
- Nombre: siempre "Gen Hybrid". Claim: "Naciste de un elemento. Fórjate híbrido."
- Tono épico pero cercano, frases cortas, tuteo, sin jerga de élite.
- Colores: fondo #0A0A0A, texto #F5F5F2, lima #C8F03C. Viento #B8BEC6, Agua #2F7DE1, Tierra #C2582E, Fuego #E5322D.
- Tipografías: Boska (titulares, clase `.d`) y Satoshi (texto), en `src/app/fonts`.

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
