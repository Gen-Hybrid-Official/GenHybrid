# Plan de desarrollo · Gen Hybrid

Demo Day: lunes 21 de diciembre de 2026. Regla: mejor lanzado que perfecto.
Cada tarea se hace en una rama propia (`tarea/nombre-corto`) y termina en un PR revisado.

## MVP: 4 pantallas
| # | Tarea | Responsable | Estado |
|---|-------|-------------|--------|
| 0 | Base del proyecto (Next.js + Supabase + Vercel) | Sergio | Hecho |
| 1 | Auth con Supabase (registro e inicio de sesión) | Sofía (pantallas) y Sergio (Supabase) | Pantallas hechas; falta activarlo en Supabase |
| 2 | Origen: test inicial, gen dominante y cromo (nivel de cada gen) | Sofía | Fase 1 hecha (en el navegador) |
| 3 | Forja: reto de 10 entrenos en 17 días, registro de entrenos y cromo Gen H al completarlo | Sofía | Fase 1 hecha (en el navegador) |
| 4 | Batalla + Sala: calendario unificado de carreras y, en cada una, quién va / busca compañía / duda | Sofía | Fase 1 hecha (en el navegador) |
| 5 | Perfil del deportista | Sofía | Fase 1 hecha (en el navegador) |
| 6 | Landing con lista de espera (tabla `waitlist` en Supabase) | Sergio | En revisión |
| 7 | Analítica (tests, tarjetas compartidas, entrenos, intención por carrera) | | Por hacer |
| 8 | Despliegue en Vercel con dominio | | Por hacer |

## Decisiones
- Repo público (Vercel Hobby no despliega repos privados de una organización). Sin claves dentro.
- main protegida: solo entra código por PR con una aprobación.
- Lista de espera: tabla `waitlist` solo con inserción pública (RLS), sin lectura desde la web. La columna `entorno` separa las altas de prueba (preview) de las reales (production).
- Webapp en `/app` (rama `sofia/webapp`). Fase 1: todo el estado en el navegador (`src/lib/app/store.ts`, localStorage) detrás de la interfaz `Repo`. Personas, contadores y solicitudes son de ejemplo y lo dicen en pantalla.
- Cuenta: correo y contraseña con Supabase Auth (`src/lib/app/auth.ts`). Sin cuenta se ven Inicio, Batalla y lo básico de cada carrera; La Forja, Perfil, marcar carrera y votar piden registro. El test se hace sin cuenta: al acabar dice el gen y enseña el cromo desenfocado; para abrirlo hay que registrarse (hasta entonces el resultado solo vive en esa pestaña, `usePendiente` en `store.ts`). Tras crear la cuenta, bienvenida de 4 pantallas (`/app/bienvenida`). Sin claves de Supabase y solo en desarrollo, la cuenta es simulada.
- Test de Origen y La Forja siguen `docs/test-origen.md` (Sergio y David): dos formatos (primera o siguiente carrera), 10 retos repartidos según lo que le falta a cada gen y carrera que encaja por pesos. Cuenta un reto al día y solo si a ese gen le quedan retos; los demás entrenos se guardan sin sumar. Código en `src/lib/app/logic.ts` (`puntuar`, `repartir`, `progreso`, `recomendar`).
- Los resultados del test anterior al 19 dic no valen: se pide repetirlo.
- Fase 2 de la webapp: tablas `perfiles`, `resultados_test`, `entrenos`, `estado_carrera`, `solicitudes` y `votos` con RLS y migraciones; cambiar `localRepo` por un repo de Supabase.
- Sistema de genes: run→Viento, erg→Agua, mus→Tierra, str→Fuego. El test da el gen dominante (empate: orden Viento, Agua, Tierra, Fuego). Gen H no es resultado del test: es tener los cuatro genes encendidos (75 o más), como dice `docs/test-origen.md`. Rangos de La Forja: Incandescente, En el yunque, Rescoldo.
