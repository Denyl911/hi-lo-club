# Design Document v0.2: conteo de cartas gamificado

Borrador para revisión · 22 de diciembre de 2026 · Sustituye a v0.1 · React Native + Expo + TypeScript

## 0. Revisión de v0.1

Veredicto. La base es buena: motor puro y testeable, contenido como datos, local primero y dominio antes que avance. Hay que corregir tres cosas antes de programar: la diferenciación ya no se sostiene, hay errores que el motor heredaría y el MVP no cabe en el plazo.

### 0.1 Contraste con el mercado

| Producto | Qué ofrece | Implicación |
|---|---|---|
| Count Dojo | Ruta estilo Duolingo, 6 unidades, 100+ lecciones, rachas, repaso de puntos débiles, simulador, desviaciones. Solo inglés, corazones, suscripción | Cubre casi todo v0.1, pero con mucho texto y mala interfaz (valoración propia) |
| Blackjack Apprenticeship | Trainer de una marca de contadores: cuenta, cuenta verdadera y corrección de desviaciones | Marca creíble, con interfaz y experiencia anticuadas (valoración propia) |
| BlackJack Strategist | Hi-Lo, KO y Omega II, con interfaz en español | El español por sí solo no basta |

Posicionamiento propuesto: competir por experiencia. Una app que se aprende jugando, con poco texto y una interfaz cuidada, en español, sin corazones ni energía y sin cuenta. La ventaja hay que demostrarla: el listón está en la sección 7 y se prueba con usuarios antes de programar.

### 0.2 Errores e inconsistencias corregidos

| Problema en v0.1 | Corrección en v0.2 |
|---|---|
| «Cancela el par» solo ofrece +2, 0 y −2, pero un par Hi-Lo también puede sumar +1 o −1 | Cinco respuestas |
| El tipo Action no incluye seguro, la desviación más conocida | Decisión de seguro separada |
| `basicStrategy` no sabe si se puede doblar, dividir o rendirse | Recibe las acciones permitidas |
| `deviation` ignora sistema y reglas | Índices por sistema y reglas |
| Redondeo de la cuenta verdadera sin definir | Convención única declarada |
| KO y Omega II no caben en la interfaz (cuenta inicial y conteo aparte de ases) | Contrato ampliado |
| El loop depende del SRS, pero el MVP no lo incluye | SRS entra al MVP |
| La mesa del MVP muestra TC, que se enseña hasta la Unidad 3 | La mesa pasa a Fase 2 |
| Cofre «solo cosmético» que entrega protectores de racha | Se elimina el cofre aleatorio |
| Corazones frente a «nunca bloquea aprender» | Sin corazones |
| Racha por meta de XP y también por repaso | Una sola regla |
| Métricas D1/D7/D30 con analítica solo local | Telemetría mínima opt-in |
| `srs_cards` sin sistema ni reglas | Clave compuesta |

### 0.3 Restricciones externas que v0.1 no contemplaba

- Clasificación por edad. Asumir app para adultos. En Europa, PEGI aplica 18 a juegos que simulan casino; en Australia el juego simulado exige R18+. En el App Store de EE. UU., Count Dojo aparece como 13+, así que varía por región.
- Google Play. Una cuenta personal creada después del 13 de noviembre de 2023 necesita 12 testers inscritos 14 días seguidos antes de pedir producción.
- Dispositivos en casinos. En Nevada es delito usar software que lleve las cartas en un casino (NRS 465.075). La app no debe ofrecer un contador manual utilizable en mesa.
- Nombre. «Countly» ya es una plataforma de analítica. Descartarlo.

## 1. Producto

App móvil para aprender a contar cartas desde las reglas de decisión hasta la mesa completa, en sesiones de 3 a 5 minutos. El usuario no decide qué practicar: la app le propone el siguiente paso según su dominio.

Público principal: adultos hispanohablantes que conocen las reglas del blackjack y quieren aprender a contar. Secundario: quien ya usa Hi-Lo y busca velocidad. No es: una app de apuestas; no hay dinero real, enlaces a casinos ni promesas de ganancia.

Principios:
- Sesiones cortas y el siguiente paso siempre visible.
- Dominio medido en precisión y velocidad, no en lecciones terminadas.
- Cada error explica en una línea qué era correcto y por qué.
- Local primero: todo funciona sin cuenta ni conexión.
- Contenido como datos; motor sin UI y con pruebas exhaustivas.
- Equivocarse nunca bloquea ni cuesta recursos.
- Honestidad: el conteo da una ventaja pequeña, con mucha varianza y solo en ciertas condiciones.

## 2. Loop

1. Abrir la app y ver «Tu sesión de hoy»: repaso vencido más un nodo nuevo.
2. Completar la sesión y recibir XP, progreso de dominio y la mejora concreta («ya cuentas un mazo 4 s más rápido»).
3. Si quiere más, práctica libre con récords personales.

Regla única de racha: el día cuenta al alcanzar la meta de XP (10, 20 o 30). Lecciones, repaso y drills suman a la misma meta. Protector de racha: se gana uno por cada 7 días cumplidos, máximo 2.

Sin corazones ni energía. Duolingo cambió corazones por energía en 2025 y eso generó quejas de usuarios; aquí no hay costo por practicar. Estrellas (1 a 3) por precisión y velocidad; repetir una lección da XP reducido.

## 3. Roadmap

| Unidad | Contenido | Fase |
|---|---|---|
| 0. Antes de empezar (2 min) | Ventaja real y varianza, barajadoras continuas, juego online, pago 6:5, expulsión y dispositivos | MVP |
| 1. Hi-Lo | Valores, cancelación, cuenta corrida, cuenta de un mazo, carta faltante | MVP |
| 2. Estrategia básica | Duros, suaves, pares, rendición; 6 mazos, S17, DAS, rendición tardía | MVP |
| 3. Cuenta verdadera y apuestas | Mazos restantes, conversión, rampa, banca y riesgo de ruina | Fase 2 |
| 4. Integración | Seguro, Illustrious 18, Fab 4, mesa completa, distracciones, examen | Fase 2 |

- La primera lección es de Hi-Lo porque engancha rápido. La estrategia básica es requisito para la mesa y las apuestas.
- Las unidades 1 y 2 se pueden avanzar en paralelo.
- Prueba de nivel para saltar unidades: precisión y velocidad en el mismo intento.
- Se enseña jugando: sin tarjetas de teoría; la explicación aparece sobre las cartas o al fallar.
- Sistemas adicionales: KO en Fase 2; Omega II y Wong Halves en Fase 3. El dominio se guarda por sistema.

## 4. Ejercicios

| Ejercicio | Formato | Fase |
|---|---|---|
| Valor relámpago | Carta → +1, 0, −1 | MVP |
| Cancela el par | Dos cartas → +2, +1, 0, −1, −2 | MVP |
| Cuenta la secuencia | N cartas → cuenta final | MVP |
| Cuenta el mazo | Mazo completo cronometrado, con carta oculta a adivinar | MVP |
| Cuenta la ronda | Se reparte una mesa; solo observas y cuentas, incluida la carta tapada al revelarse | MVP |
| ¿Qué jugada? | Mano contra dealer → pedir, plantarse, doblar, dividir, rendirse | MVP |
| Convierte a TC | Cuenta corrida y bandeja de descarte → TC | Fase 2 |
| ¿Cuánto apuestas? | TC, banca y unidad → monto | Fase 2 |
| Desviación o no | Mano y TC → jugada | Fase 2 |
| Mesa | Manos completas con fichas ficticias | Fase 2 |

La dificultad sube (velocidad, cartas simultáneas) solo tras varias respuestas exactas y baja tras dos fallos. La cuenta debe introducirse con teclado o selector, no elegirse entre opciones, para que no se pueda adivinar.

## 5. Aprendizaje y dominio

- Repetición espaciada para estrategia y desviaciones, con ts-fsrs en lugar de un SM-2 propio. FSRS predice mejor el olvido en datos de tarjetas; falta comprobar cuánto aporta en decisiones de blackjack.
- Calificación automática: fallo = «otra vez»; acierto lento = «difícil»; acierto normal = «bien». El usuario no se autoevalúa.
- Práctica cronometrada para valores y cuenta, donde importa la automaticidad más que el recuerdo.
- Intercalado: una vez aprendidos por separado, duros, suaves y pares se mezclan.

### Umbrales iniciales de desbloqueo

Son puntos de partida para calibrar con los testers.

| Habilidad | Precisión | Velocidad |
|---|---|---|
| Valores | 95% de las últimas 40 | mediana ≤ 1.2 s |
| Cancelación | 90% de las últimas 30 | mediana ≤ 1.5 s |
| Secuencia | 5 exactas seguidas | ≤ 1 s por carta |
| Mazo completo | 3 exactos seguidos | ≤ 40 s (meta avanzada: 30 s) |
| Estrategia (por bloque) | 95% de las últimas 50 | mediana ≤ 3 s |
| Cuenta verdadera | 90% de las últimas 30 | mediana ≤ 3 s |

Un desbloqueo es permanente. El decaimiento del dominio solo genera repasos y recomendaciones; nunca vuelve a cerrar un nodo.

### 5.1 Modelo de dominio

Cada habilidad (ej. `hilo.valores`, `estrategia.duros`, `cuenta.verdadera`) guarda:

- `mastery`: 0–1, media ponderada de aciertos recientes con decaimiento por tiempo.
- `attempts`, `correct`, `bestStreak`, `avgResponseMs`.
- `lastPracticedAt`, `nextReviewAt` (para SRS).

El roadmap lee el dominio para desbloquear; la pantalla de práctica recomienda el drill de la habilidad más débil o vencida. Esto es lo que hace que la app se sienta como un entrenador y no como una lista de minijuegos.

## 6. Recompensas

- MVP: XP, nivel, racha, estrellas, récords personales y 5 logros ligados a destrezas (primer mazo exacto, mazo en menos de 40 s, 50 decisiones seguidas, 7 y 30 días).
- Fase 2: temas de mesa y dorsos desbloqueables por logros. Las gemas solo entran si hay suficiente en qué gastarlas.
- Sin recompensas aleatorias ni cofres: evitan parecerse a una mecánica de apuesta.
- Fase 3: ligas semanales, solo si la retención lo justifica.

## 7. Pantallas y diseño

MVP con cuatro pestañas: Hoy/Aprender, Práctica, Guía y Perfil. El árbol de sistemas aparece en Fase 2, cuando haya más de un sistema.

- Onboarding: confirmar mayoría de edad, meta diaria y prueba de nivel opcional. La primera carta contada en menos de 60 s.
- Casino nocturno sobrio: azul profundo, fieltro verde, acentos dorados, cartas dibujadas con Views y números grandes.
- Valor Hi-Lo sobre la carta en modo aprendizaje, con retiro gradual.
- Reanimated para cartas; háptica y sonido desactivables.
- Accesibilidad: áreas táctiles ≥ 44 pt, contraste AA, icono y texto además de color, reducir movimiento. En drills cronometrados, modo sin límite de tiempo.

Listón de experiencia:
- Cada lección empieza con una carta, no con un texto.
- Máximo 15 palabras por pantalla en lecciones y drills.
- Una sola acción principal por pantalla, al alcance del pulgar.
- Los errores se explican con animación: la cuenta avanza carta por carta.
- Las tablas densas viven solo en la Guía.
- Identidad propia: paleta, tipografía y un reparto de cartas reconocible, sin plantillas genéricas.
- Cada pantalla clave se prueba como prototipo con 5 personas. Si hay que explicarla, se rediseña.

## 8. Arquitectura

### 8.1 Stack

| Capa | Elección |
|---|---|
| Framework | Expo SDK 58 (estable; el 59 está en beta), TypeScript estricto |
| Ejecución | Development build desde el día 1, porque Expo Go solo admite el SDK más reciente |
| Navegación y animación | Expo Router, Reanimated, Gesture Handler |
| Estado | Zustand |
| Persistencia | expo-sqlite + Drizzle; expo-sqlite/kv-store para preferencias (se elimina MMKV) |
| Repetición espaciada | ts-fsrs |
| Validación de contenido | Zod, también en CI |
| Pruebas | bun test en el motor, jest-expo en componentes, Maestro en flujos críticos |
| Entrega | EAS Build y EAS Update |
| Backend (Fase 3) | Bun, Elysia, PostgreSQL |

Skia queda fuera hasta que una necesidad concreta lo justifique.

### 8.2 Repositorio

```text
blackjack-counting-game/
  apps/mobile/        app/ (rutas), src/{components,features,stores,db}
  packages/engine/    cards, rng, counting, hand, strategy, betting, mastery, srs
  packages/content/   lecciones JSON y tablas por reglas
  DESIGN.md
```

engine no importa nada de React Native.

### 8.3 Contratos del motor

```ts
interface CountingSystem {
  id: 'hilo' | 'ko' | 'omega2' | 'wong-halves';
  values: Record<Rank, number>;
  balanced: boolean;
  initialRunningCount(decks: number): number; // KO: 4 - 4 * decks
  sideCounts?: Rank[];                        // Omega II: ['A']
}

function createShoe(decks: number, penetration: number, seed: number): Shoe;

function runningCount(visible: Card[], sys: CountingSystem, decks: number): number;

// Convención única: redondear hacia abajo (floor), ver BASES.md §3.
function trueCount(rc: number, decksRemaining: number): number;

type Action = 'hit' | 'stand' | 'double' | 'split' | 'surrender';

interface DecisionContext {
  hand: Card[];
  dealerUp: Card;
  rules: TableRules;
  allowed: Action[];
}

function basicStrategy(ctx: DecisionContext): Action;
function deviation(ctx: DecisionContext, tc: number, sys: CountingSystem): Action | null;
function takeInsurance(tc: number, sys: CountingSystem, rules: TableRules): boolean;
```

- El generador aleatorio es propio, con semilla y versionado, para que un «zapato del día» no cambie entre versiones.
- Los índices de desviación se verifican con la misma convención de redondeo y las mismas reglas que usa el motor. No se reutilizan entre sistemas.
- La carta tapada no se cuenta hasta que se revela.
- KO no usa trueCount.

### 8.4 Pruebas obligatorias

- Cada celda de cada tabla de estrategia contra una fuente de referencia documentada.
- Un zapato completo termina en 0 con sistemas balanceados; en KO termina en +4.
- La misma semilla produce el mismo zapato.
- Casos negativos de redondeo (floor), manos con varios ases y manos divididas.

### 8.5 Datos

| Tabla | Contenido clave |
|---|---|
| `attempts` | Registro de cada respuesta: habilidad, sistema, reglas, acierto, milisegundos, fecha |
| `srs_cards` | Clave: sistema + reglas + decisión; estado FSRS |
| `skill_mastery` | Habilidad + sistema; resumen derivado de attempts |
| `lesson_progress` | Lección + sistema; estrellas y mejor precisión |
| `profile` | XP, racha, protectores, meta |
| `daily_activity` | Fecha local y XP del día |
| `achievements`, `settings` | Logros y preferencias |

Desde el inicio: identificadores UUID y `updated_at` para sincronizar después, migraciones Drizzle probadas con datos de versiones anteriores y pruebas de racha con cambios de zona horaria y de reloj.

### 8.6 Backend (fase posterior, no MVP)

Solo cuando haya una razón: cuentas (email/social), sincronización de progreso entre dispositivos, ligas semanales, retos diarios con semilla compartida y analítica de aprendizaje. Bun + Elysia + PostgreSQL + Drizzle, reutilizando `packages/engine` para validar resultados de ligas en servidor y evitar trampas obvias. La app debe seguir funcionando 100% offline sin cuenta.

## 9. Notificaciones

- Un recordatorio local al día, a la hora elegida y solo si falta la meta. El mensaje de repaso vencido va en ese mismo aviso.
- Pedir permiso después de la primera lección, no al abrir la app.
- Probar entrega en el Redmi con la app cerrada y el ahorro de batería activo.
- Tono sin culpa: «Tu sesión de hoy son 3 minutos».

## 10. Métricas

Telemetría anónima, opt-in y mínima desde la prueba cerrada. Las metas son hipótesis iniciales, no referencias de la industria.

| Métrica | Meta inicial |
|---|---|
| Termina la primera lección | ≥ 70% |
| Retención D1 / D7 | ≥ 35% / ≥ 15% |
| Mejora de tiempo en mazo completo tras 7 sesiones | ≥ 25% |
| Precisión de estrategia tras 2 semanas | ≥ 90% |
| Sesiones sin fallos de la app | ≥ 99.5% |

Con 12 a 20 testers la retención solo es orientativa; las entrevistas pesan más que los porcentajes.

## 11. Alcance y plan

Estimación para una persona a ritmo parcial. Es un juicio de planificación, a revisar al cerrar la Fase 0.

| Fase | Duración | Entregable |
|---|---|---|
| 0. Base | 1–2 semanas | Repo, development build en el Redmi, motor Hi-Lo y estrategia con pruebas, componente Carta, prototipo de Hoy, drill y resultado. Empezar a reclutar testers |
| 1a. Primer loop | 2–3 semanas | Unidades 0 y 1, sus drills, XP y racha. Abrir prueba cerrada |
| 1b. MVP | 3–4 semanas | Unidad 2, FSRS, Cuenta la ronda, Guía, recordatorio, telemetría opt-in |
| 2. Aprendizaje completo | 6–8 semanas | Unidades 3 y 4, mesa, desviaciones, KO, estadísticas, iOS |
| 3. Social y avanzado | Según datos | Cuentas, sincronización, ligas, Omega II, Wong Halves, Pro |

Criterios de salida del MVP:
- 8 de 12 testers completan la Unidad 1 sin ayuda.
- Al menos 5 mantienen una racha de 3 días.
- Los que terminan la Unidad 1 cuentan un mazo exacto en 60 s o menos.
- Ningún error conocido en conteo o estrategia.

Primeros recortes si el plazo aprieta: logros, prueba de nivel y Cuenta la ronda. Nunca las pruebas del motor.

## 12. Riesgos

| Riesgo | Mitigación |
|---|---|
| Competidor establecido | Superarlo en experiencia y comprobarlo con usuarios antes de la Fase 2 |
| Rechazo o clasificación restrictiva en tiendas | Declarar juego simulado con honestidad, público adulto, sin dinero real |
| Contenido incorrecto | Fuentes documentadas, tablas como pruebas, botón para reportar errores |
| Daño por juego | Unidad 0 honesta, sin promesas, enlace de ayuda para juego problemático |
| Marketing restringido | Revisar políticas de anuncios antes de presupuestar adquisición |
| Rendimiento | Medir en el Redmi Note 13 desde la Fase 0 |
| Alcance | Cada función nueva requiere un dato de testers que la justifique |

Fuera de alcance: dinero real, enlaces a casinos, asesoría de apuestas, contador para usar en mesa, multijugador, otros juegos y reconocimiento por cámara.

## 13. Decisiones

Propuestas en v0.2 (confirmar):
- Español primero, con textos preparados para i18n.
- Sin corazones ni energía.
- Sin cuenta obligatoria.
- Plan de estudios gratuito completo; Pro posterior para sistemas avanzados y estadísticas. Como referencia, Count Dojo cobra 9.99 USD al mes o 59.99 al año.
- Sin anuncios.

Abiertas:
- Nombre y mascota, tras revisar marcas y tiendas.
- Países de lanzamiento, según clasificación por edad.
- Reglas por defecto según las mesas del mercado objetivo (S17 o H17).

## 14. Siguiente paso

1. Diseñar y probar las pantallas Hoy, drill y resultado antes de programarlas.
2. Crear el repo y el development build.
3. Escribir las pruebas de Hi-Lo antes que la UI.
4. Dejar «Valores de carta» jugable en el Redmi.
5. Invitar a unos 20 testers, para tener margen sobre los 12.