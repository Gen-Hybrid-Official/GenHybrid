# GenHybrid

## Qué es
Web app para guerreros híbridos novatos (gente que entrena y le atrae Hyrox, Deca y similares pero no ha competido): descubren qué formato pueden terminar, se preparan con un reto de entrenos y encuentran con quién ir a su primera carrera.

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
- supabase/migrations: cambios de base de datos
- .env.example: variables de entorno necesarias (sin valores)

@AGENTS.md
