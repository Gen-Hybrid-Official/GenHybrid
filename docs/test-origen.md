# Test de Origen y algoritmo (versión final, 19 dic 2026)

Preguntas cerradas por Sergio y validadas con David (experto en HYROX). Objetivo del algoritmo: **sencillo, para que no falle**.

## Los cuatro genes

| Gen | Qué mide | Ejercicios |
|---|---|---|
| Viento | Carrera y velocidad | Correr |
| Agua | Ergómetros | SkiErg, remo, airbike |
| Tierra | Resistencia | Wall balls, zancadas, burpees, farmer carry, sentadillas (también con peso) |
| Fuego | Trineos | Sled push y sled pull |

Cada respuesta puntuable vale **0, 1, 2 o 3** (primera opción = 0, última = 3).

**Estructura de los dos formatos:** 8 preguntas que puntúan, **2 por gen** (Viento, Agua, Tierra y Fuego), más unas preguntas sin puntuar:
- A · Mi primera carrera: 1 extra (días de entreno). Total: 9.
- B · Mi siguiente carrera: 4 extra (días de entreno, última carrera, tiempo y dónde se te escapó el tiempo). Total: 12.

---

## Cómo se muestra el test (pantallas)

Regla general: **la segunda pregunta aparece debajo de la primera, en la misma pantalla, en cuanto se responde la primera**. La primera no desaparece. Al responder la segunda, se pasa a la pantalla siguiente.

**Pantallas de los genes:** cada gen tiene su pantalla **tematizada**: su símbolo (Viento = octaedro, Agua = icosaedro, Tierra = cubo, Fuego = tetraedro) y su color de marca. Orden: Viento → Agua → Tierra → Fuego.

### Formato A · Mi primera carrera
1. Días que entrenas a la semana
2. **Viento**: pregunta 1 → al responder, aparece debajo la 2 → al responder, siguiente pantalla
3. **Agua**: igual (1, luego 2)
4. **Tierra**: igual
5. **Fuego**: igual → resultado

### Formato B · Mi siguiente carrera
1. ¿Cuál fue tu última carrera? → al responder, aparece debajo ¿Qué tiempo hiciste? → siguiente pantalla
2. ¿Dónde se te escapó el tiempo? (pantalla propia)
3. **Viento**, **Agua**, **Tierra** y **Fuego**: igual que en el formato A, cada gen en su pantalla con la 1 y luego la 2
4. Días que entrenas a la semana (última pantalla) → resultado

**Decidido (Sergio, 19 dic):** «Días que entrenas a la semana» va en una pantalla propia: es la **primera** pregunta en el formato A y la **última** en el formato B.

### Duda abierta (para decidir al maquetar)
1. **«¿Dónde se te escapó el tiempo?»** (formato B) va en una pantalla propia porque probablemente no cabe en el móvil junto a «¿Cuál fue tu última carrera?» y «¿Qué tiempo hiciste?». **Si las tres caben en 390×844 sin scroll, van juntas en una sola pantalla**, apareciendo una debajo de otra igual que el resto.

---

## Formato A · Mi primera carrera

**Sin puntuar**
1. Días que entrenas a la semana · 1–2 / 3 / 4–5 / 6 o más

**Viento**
1. ¿Cuántos km corres en un entrenamiento? · Menos de 2 km / 2–5 / 5–10 / Más de 10
2. ¿Y a qué ritmo? · Ni idea / Más de 7:00 min/km / 5:00–7:00 min/km / Menos de 5:00 min/km

**Agua**
1. ¿Usas el remo, el SkiErg o la airbike? · Nunca / Una vez por semana / En casi todos mis entrenos / Siempre
2. ¿Cuánto aguantas en una de esas máquinas a ritmo constante? · Menos de 2 min / 5 min / 10 min / Más de 10 min

**Tierra**
1. ¿Cuántas wall balls seguidas aguantas? · Menos de 10 / 10–25 / 25–50 / Más de 50
2. ¿Con cuánto peso entrenas las zancadas? · Sin peso / 5 kg / 10 kg / 20 kg

**Fuego**
1. ¿Has entrenado los trineos? · Nunca / Lo he probado / A menudo / Siempre
2. ¿Con qué peso sueles entrenar? · Sin peso / Hasta 50 kg / Entre 50 y 75 kg / Más de 75 kg

---

## Formato B · Mi siguiente carrera

**Sin puntuar (al principio)**
1. ¿Cuál fue tu última carrera? · HYROX / DEKA / HYATLON / ATHX / Otra
2. ¿Qué tiempo hiciste? (opcional, hh:mm)
3. ¿Dónde se te escapó el tiempo? (máx. 2) · Corriendo (Viento) / En los ergómetros (Agua) / En wall balls y zancadas (Tierra) / En los trineos (Fuego)

**Viento**
1. ¿Cuántos km corres en un entrenamiento? · Menos de 5 km / 5–10 / 10–20 / Más de 20
2. ¿Y a qué ritmo? · Más de 6:00 min/km / 6:00–5:00 / 5:00–4:00 / Menos de 4:00

**Agua**
1. ¿Cuál es tu ritmo en el SkiErg? (por 500 m) · Más de 2:25 / 2:25–2:00 / 2:00–1:50 / Menos de 1:50
2. ¿Y el de remo? (por 500 m) · Más de 2:25 / 2:25–2:00 / 2:00–1:45 / Menos de 1:45

**Tierra**
1. ¿Cuántas wall balls seguidas aguantas? · Menos de 25 / 25–50 / 50–75 / Las 100 unbroken
2. ¿Con cuánto peso entrenas las zancadas? · 10 kg / 20 kg / 30 kg / Más de 30 kg

**Fuego**
1. ¿En el Sled Push? · Casi muero / Paré dos veces cada recta / Paré una vez por recta / No paré nunca
2. ¿Y en el Sled Pull? · Me adelantó medio mundo / Me adelantaron algunos / Mantuve mi posición / Adelanté yo

**Sin puntuar (al final)**
4. Días que entrenas a la semana · 1–2 / 3 / 4–5 / 6 o más

---

## Algoritmo

### 1. Puntos de cada gen
- `puntos = (respuesta1 + respuesta2) / 2` → de 0 a 3.
- Solo en B: si el gen está marcado en «¿Dónde se te escapó el tiempo?», `puntos = puntos − 0,75` (mínimo 0).
- `porcentaje = round(puntos / 3 × 100)`. Es lo que se ve en el cromo.

### 2. Estado de cada gen
| Porcentaje | Estado |
|---|---|
| 0–32 % | Apagado |
| 33–74 % | Chispa |
| 75–100 % | Encendido |

Los cuatro encendidos = **Gen H**, pero solo al completar La Forja (10 retos). Si el test ya da los cuatro encendidos, se le dice «Sobre el papel eres Gen H. Ahora demuéstralo en La Forja» y el cromo Gen H se desbloquea al acabar los retos (con los cuatro al 100 %, el reparto es 3/3/2/2).

### 3. Gen dominante y gen débil
- **Dominante** = el de mayor porcentaje. **Débil** = el de menor.
- Empate: se resuelve con el orden fijo Viento > Agua > Tierra > Fuego (para el dominante, el primero de la lista; para el débil, el último).

### 4. La Forja: 10 retos repartidos de forma progresiva
Cada gen recibe trabajo en proporción a lo que le falta para el 100 %.

1. `falta = 100 − porcentaje` para cada gen.
2. `reparto = falta / suma de las cuatro faltas` (suma 100 %).
3. `retos = reparto × 10`, redondeado de forma que el total sea 10 (método del mayor resto).
4. El gen dominante tiene **siempre al menos 1 reto**: si le salen 0, se le quita uno al gen con más retos.
5. Si los cuatro están al 100 %: 3 / 3 / 2 / 2 por el orden fijo.

Ejemplo: Fuego 75 %, Viento 50 %, Tierra 25 %, Agua 0 %
→ faltas 25 / 50 / 75 / 100 (suma 250) → 10 % / 20 % / 30 % / 40 % → **1 / 2 / 3 / 4 retos**.

**Reto del gen dominante: para lucirse.** Lleva un mensaje del tipo:
> «Este es tu terreno. Lúcete y compártelo.»

Al completarlo se ofrece compartir el resultado (con el cromo).

**Ritmo sugerido** según los días de entreno: 1–2 días → 2 retos por semana · 3 días → 3 · 4 o más → 4.

Cada reto completado suma a su gen `falta / retos de ese gen`, de modo que al terminar todos sus retos el gen llega al 100 % (encendido).

### 5. Carrera que encaja (Batalla)
`encaje = Σ peso × puntos del gen`

| Carrera | Viento | Agua | Tierra | Fuego |
|---|---|---|---|---|
| HYROX | 0,40 | 0,15 | 0,30 | 0,15 |
| HYATLON H6 | 0,40 | 0,20 | 0,30 | 0,10 |
| HYATLON H8 | 0,40 | 0,15 | 0,30 | 0,15 |
| DEKA FIT | 0,20 | 0,30 | 0,40 | 0,10 |
| DEKA MILE | 0,10 | 0,35 | 0,45 | 0,10 |
| DEKA STRONG | 0 | 0,35 | 0,50 | 0,15 |
| ATHX | 0,15 | 0,30 | 0,55 | 0 |

- A: si la media de los cuatro genes es menor de 1,5 puntos, solo carreras de entrada (DEKA MILE, HYATLON H6, HYROX en dobles). ATHX nunca como primera carrera.
- B: se propone repetir su formato para batir su marca. Si dio su tiempo, objetivo = tiempo − 5 %.

### 6. Pantalla de resultado
Cromo con el gen dominante (color e icono) · barras de los cuatro genes con su estado · reparto de La Forja · carrera recomendada · botón «Empezar La Forja».

Aviso: «Esto es una orientación para elegir carrera, no una evaluación médica».
