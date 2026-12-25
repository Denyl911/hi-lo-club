# Plan: onboarding sin pantalla de edad, Camino desbloqueable, formato de lecciones y Guía interactiva

Fecha: 2026-12-25 · Estado: implementado y verificado en Redmi Note 13 (capturas de onboarding, Camino U0, lección con destacados, Guía táctil, hoja «Ver guía» y toque en carta)

## 0. Causa raíz: «Cuándo» nunca se desbloquea en el Camino

Verificado en código, no es percepción:

1. `app/camino.tsx:93-107` — la cadena *Antes de empezar* es secuencial:
   si `u0-l1-que-es-contar` no está en `completedLessons`, «Cuándo» sale
   `locked`, y el nodo locked es un `View` no pulsable (`camino.tsx:79-84`):
   sin feedback ni explicación.
2. `packages/content/src/lessons/u0-l1-que-es-contar.json` — su único ejercicio
   exige `accuracy 0.95` **y** `medianMs ≤ 1200` para completar la lección.
3. `app/drill.tsx:721-726` (`lessonIdFor`) — si el drill no cumple ambos
   criterios, `finishDrill` no marca la lección como completada.
4. `app/lesson.tsx:92-104` — completar leyendo («Entendido») solo existe
   cuando la lección tiene 0 ejercicios; u0-l1 tiene 1, así que no hay otra vía.

Resultado: un usuario nuevo que no bate 95 % de acierto a <1,2 s por carta
queda bloqueado para siempre en «Qué es», sin saber por qué. (Las cadenas
*El conteo* y *Estrategia* arrancan independientes: `unlocked = true` en
`camino.tsx:115,135`, así que el bloqueo es solo dentro de U0.)

## 1. Arreglo del Camino (primero, es un bug)

- **U0 se completa leyendo.** En `lesson.tsx`, si `unitId === 'u0-antes-de-empezar'`,
  tras la teoría se ofrece «Entendido» → `completeLesson(id)` (el drill queda
  como práctica opcional enlazada, no como puerta). Sin tocar el JSON.
  Alternativa descartada: relajar el `medianMs` de u0-l1 — sigue siendo una
  puerta de velocidad para una lección introductoria.
- **Nodos locked pulsables con motivo.** `NodeTile` pasa a `Pressable` también
  en locked y muestra el requisito anterior, p. ej.
  «Termina antes «Qué es contar cartas» para desbloquear esto»
  (Alert o banner bajo la sección; sin librería nueva). Aplica a las 4 cadenas.
- Aceptación: instalación limpia → leer «Qué es» → «Cuándo» pasa a `current`.

## 2. Formato de texto en lecciones (fuente, alineación y destacados)

Hoy (`app/lesson.tsx:79-95`): la teoría va dentro de `Felt`, centrada,
`fontSize: 26 / lineHeight: 34`, sin `fontFamily` en todo `apps/mobile`
(grep sin resultados; `expo-font` no está instalado). El centrado en frases
de 2–3 líneas se lee mal, y nada jerarquiza qué importa (valores, rangos,
acciones) frente al resto.

Cambios propuestos:

1. **Alineación y tamaño.** Texto a la izquierda (`textAlign: 'left'`),
   cuerpo 17–18 pt con `lineHeight` 26–28 (≈1,5), bloque con padding dentro
   del panel. El contador `1/3` deja de ir centrado bajo el texto: eyebrow
   superior en el panel o puntos de progreso. Título de lección en 28–32 pt.
   Nada por debajo de 16 pt; `allowFontScaling` se mantiene por defecto.
2. **Fuente real, empaquetada.** Instalar `expo-font` con
   `bunx @expo/agent-cli install expo-font` (nunca a mano) y cargar dos
   familias OFL descargadas a `apps/mobile/assets/fonts/` (sin red en tiempo
   de ejecución): **Playfair Display 700** para título/eyebrow de lección
   (carácter de casino elegante) y **Inter 400/600** para el cuerpo (legible
   en pequeño). Carga en `app/_layout.tsx` con `useFonts`; mientras carga se
   mantiene el splash (`expo-splash-screen` ya está en plugins) y si falla,
   fallback al sistema sin bloquear. Tokens en `src/theme.ts`:
   `fonts = { display, body, bodyMedium }`, aplicados en esta fase solo a
   `lesson.tsx` (el resto de pantallas migra después, si se aprueba).
   Requiere rebuild nativo (módulo nuevo) → verificar en el Redmi.
3. **Palabras importantes resaltadas, sin romper el esquema.** La teoría
   sigue siendo `string[]` en los JSON; se adopta marcado mínimo `**texto**`
   (un solo nivel). Se editan las 25 tarjetas de las 10 lecciones con la
   regla: máximo 1–2 fragmentos por tarjeta, solo valores (+1, 0, −1),
   rangos (2-6, 10-A, 12 al 16) y acciones clave («dobla», «divide siempre»,
   «nunca dividas»). El conteo de palabras de los tests de contenido no
   cambia (los asteriscos no cuentan). Render en un componente
   `TheoryText`: helper puro `splitBold(text)` exportado y testeado en
   `apps/mobile/src/` (junto a `progress.test.ts`), que trocea por `**…**`
   y pinta el trozo en negrita y dorado (`colors.gold`); números con signo
   dentro del trozo en menta (`+`) o salmón (`−`) reutilizando la lógica de
   color de `drill.tsx`. Sin segundo tipo de marca en esta fase.
4. **Ejemplo objetivo (u0-l1, tarjeta 1):**
   «Contar es sumar las cartas vistas: **2-6 suman +1**, **7-9 valen 0**,
   **10-A restan −1**.» — alineado a la izquierda, Inter, valores en dorado.
5. Fuera de alcance en esta fase: chips visuales de valores como datos
   nuevos en el JSON (sería cambio de esquema de contenido).

Aceptación: capturas en Redmi de u0-l1 y una u2 — texto a la izquierda,
fuente cargada sin salto visible tras el splash, destacados legibles,
tests de contenido y el nuevo test de `splitBold` en verde.

## 3. Onboarding nuevo (sin pantalla de 18+)

Hoy: `app/welcome.tsx` es la puerta de edad («Tengo 18 o más» / «Soy menor»),
`app/index.tsx` reexporta esa pantalla y `app/goal.tsx` cierra con
`completeOnboarding(goalXp)`. Los usuarios ya onboarded no se ven afectados.

Nuevo flujo (solo primera vez, `!onboarded`):

1. **Bienvenida** (la pantalla actual sin botones de edad): abanico de cartas,
   «Aprende a contar cartas» y la línea educativa «Sin dinero real».
   Botón único: «Empezar».
2. **Tour de secciones** (4 pantallas, estado local `index`, sin pager nuevo):
   - *Hoy* — tu sesión de 3 min, racha y meta XP del día.
   - *Camino* — ruta paso a paso: Antes de empezar → El conteo → Estrategia.
   - *Práctica* — drills por tu punto débil y Repaso SRS de tarjetas vencidas.
   - *Guía* — tablas de estrategia; toca una celda para ver la jugada.
   Cada pantalla: mini-ilustración con `CardView`/`Felt` existentes, título de
   una línea, cuerpo ≤2 líneas, puntos de progreso, «Omitir» y «Siguiente».
3. **Meta diaria** (`goal.tsx` sin cambios de lógica) → tabs.
   «Ya sé contar: hacer prueba» se mantiene.

Sin cambio de esquema en el store: el tour se muestra si `!onboarded`;
«Omitir» también llama `completeOnboarding(20)` para no repetirlo. Opcional
fase 2: «Repetir tour» en Perfil.

Nota: quitar la puerta de edad de la app no elimina la declaración de edad
que pedirá la tienda el día de publicar; el contenido sigue siendo educativo
y sin dinero real.

## 4. Guía interactiva (componente compartido)

Hoy las tablas viven solo en `app/(tabs)/guide.tsx` (constantes `TABLES`,
`CELL_COLORS`, `LEGEND`, celdas `View` sin tocar). Extraer
`src/components/StrategyTable.tsx` con props
`{ tab, highlight?: {row, col}, selectedCode?, compact?, onCellPress? }`
y comportamiento:

- **Tocar celda** → panel de detalle bajo la tabla: «17 duro vs 6 → Plantarse»,
  con fila/columna resaltadas y borde en la celda.
- **Tocar chip de leyenda** (H/S/D/P/R) → resalta todas las celdas de ese código
  y atenúa el resto (aprender por patrones).
- **Tocar encabezado** de fila/columna → cruz resaltada de esa fila/columna.
- Tabs Duros/Suaves/Pares se mantienen; si el highlight pertenece a otra
  pestaña, se cambia sola.

`guide.tsx` queda como envoltorio fino sobre el componente.

## 5. Ayuda tipo Duolingo dentro de los ejercicios

- **Drill de estrategia** (`StrategyDrill` en `app/drill.tsx`): botón
  «Ver guía» junto a las acciones. Abre hoja inferior con `StrategyTable`
  compacta, pestaña según la mano (par → suaves → duros, mismo orden que
  `basicStrategy` en `packages/engine/src/strategy.ts:215-221`) y la celda
  exacta resaltada. Helper puro nuevo:
  `cellForHand(hand, dealerUp) → { tab, row, col }` (reusa las claves de
  `TABLES`; rangos 10/J/Q/K → columna `10`), con test propio.
- **Honestidad del SRS:** abrir la guía antes de responder marca la jugada
  como *asistida*: la maestría cuenta lo respondido, pero la tarjeta SRS se
  registra como fallo (`Again`, vía `recordSrsReview(key, false, ms)`),
  y el feedback muestra «con guía». En modo Repaso la ayuda existe igual.
- **Tras fallar:** el `ErrorBanner` actual ya dice «Era …»; se añade botón
  «Ver en la tabla» que abre la hoja con la celda resaltada.
- **Tocar una carta** en drills de conteo (valor relámpago, cancela el par,
  cuenta corrida): `Pressable` sobre `CardView` → leyenda flotante con su
  valor Hi-Lo (+1/0/−1), reutilizando `valueOf` de `drill.tsx:31`.
  Desactivado en «Cuenta el mazo» (es prueba de velocidad, no de lectura).

## 6. Orden de implementación

| Fase | Cambio | Archivos | Verificación |
|---|---|---|---|
| A | Bug Camino + fuera pantalla de edad | `lesson.tsx`, `camino.tsx`, `welcome.tsx`, `index.tsx` | Instalación limpia en Redmi: leer u0-l1 desbloquea u0-l2; primer arranque ya no pregunta la edad |
| A-bis | Formato de lecciones: fuente, alineación izquierda y destacados `**…**` | `lesson.tsx`, `theme.ts`, `_layout.tsx`, `assets/fonts/`, 10 JSON de lecciones, nuevo `TheoryText` + test | Capturas Redmi (u0-l1, u2); tests de contenido y `splitBold` en verde |
| B | Tour de onboarding (4 secciones) + meta | `welcome.tsx`, opcional `profile.tsx` | Flujo completo primera vez; «Omitir» no repite al reabrir |
| C | `StrategyTable` compartida e interactiva | nuevo `src/components/StrategyTable.tsx`, `guide.tsx` | Muestreo de celdas en las 3 pestañas contra `TABLES` |
| D | Ayuda en drills (guía + tocar carta) y penalización SRS asistida | `drill.tsx`, test de `cellForHand` | Drill de estrategia: la celda resaltada coincide siempre con `ex.answer`; sin guía el SRS no cambia |
| E | Cierre | — | `bun run test`, `typecheck`, APK release y pase por el Redmi |

## 7. Criterios de aceptación

- [ ] Sin pantalla de edad en ningún arranque; usuarios existentes intactos.
- [ ] Primera vez: bienvenida → 4 secciones explicadas → meta → Hoy.
- [ ] U0-l1 completada leyendo desbloquea «Cuándo» (instalación limpia).
- [ ] Todo nodo bloqueado explica su requisito al tocarlo.
- [ ] Lecciones: texto alineado a la izquierda, fuente empaquetada cargada,
      1–2 destacados por tarjeta (valores/rangos/acciones), tests en verde.
- [ ] En Guía, tocar celda/leyenda/encabezado da feedback correcto y accesible
      (`accessibilityLabel` con la jugada).
- [ ] En «¿Qué jugada?», «Ver guía» abre la tabla en la pestaña y celda de la
      mano actual; la jugada asistida no se registra como acierto SRS.
