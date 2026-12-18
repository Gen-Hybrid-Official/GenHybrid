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

## Lista de espera: lo que no se puede romper
Al cambiar el diseño de la landing, cambia estilos y textos con libertad, pero mantén:
- El componente `<WaitlistForm camino="primera|siguiente" id="..." />` (`src/components/WaitlistForm.tsx`) dentro de cada camino. Puedes cambiar su aspecto, no su lógica.
- En el `<form>`: `action={formAction}`, el input `name="email"`, la casilla `name="consent"` con el enlace a `/privacidad`, y el campo oculto `name="camino"`.
- Los mensajes de éxito y de error (`state.status`).
- No toques `src/app/actions.ts`, `src/lib/email/welcome.ts` ni `supabase/migrations` sin avisar.
- Antes de pedir revisión: `npm run lint` y `npm run build` deben pasar, y una prueba real en la vista previa de Vercel con un email `tu+prueba@...`.
- Las altas desde vista previa o local se guardan con `entorno` `preview` o `development`. Para borrar pruebas: `delete from waitlist where entorno <> 'production' or email like '%+prueba@%';`

## Dónde está cada cosa
- plan.md: tareas y decisiones
- src/app: landing (`/`, `/primera`, `/siguiente`, `/privacidad`) y la acción de la lista de espera (`actions.ts`, guarda en Supabase y envía la bienvenida con `src/lib/email/welcome.ts`)
- supabase/migrations: cambios de base de datos
- .env.example: variables de entorno necesarias (sin valores)

@AGENTS.md
