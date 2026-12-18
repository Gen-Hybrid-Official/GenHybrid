# Plan de desarrollo · Gen Hybrid

Demo Day: lunes 21 de diciembre de 2026. Regla: mejor lanzado que perfecto.
Cada tarea se hace en una rama propia (`tarea/nombre-corto`) y termina en un PR revisado.

## MVP: 4 pantallas
| # | Tarea | Responsable | Estado |
|---|-------|-------------|--------|
| 0 | Base del proyecto (Next.js + Supabase + Vercel) | Sergio | Hecho |
| 1 | Auth con Supabase (registro e inicio de sesión) | | Por hacer |
| 2 | Origen: test inicial y tarjeta de guerrero (cromo + semáforo por bloques) | | Por hacer |
| 3 | Forja: reto de 10 entrenos en 15 días, registro de entrenos y cromo al completarlo | | Por hacer |
| 4 | Batalla + Sala: calendario unificado de carreras y, en cada una, quién va / busca compañía / duda | | Por hacer |
| 5 | Perfil del deportista | | Por hacer |
| 6 | Landing con lista de espera (tabla `waitlist` en Supabase) | Sergio | En revisión |
| 7 | Analítica (tests, tarjetas compartidas, entrenos, intención por carrera) | | Por hacer |
| 8 | Despliegue en Vercel con dominio | | Por hacer |

## Decisiones
- Repo público (Vercel Hobby no despliega repos privados de una organización). Sin claves dentro.
- main protegida: solo entra código por PR con una aprobación.
- Lista de espera: tabla `waitlist` solo con inserción pública (RLS), sin lectura desde la web. La columna `entorno` separa las altas de prueba (preview) de las reales (production).
