# Conteo

Juego móvil para aprender a contar cartas en blackjack: sesiones de 3–5 minutos,
roadmap con dominio medido y repaso espaciado (FSRS). App educativa, fichas
ficticias, sin dinero real ni enlaces a casinos. La mesa simulada es Fase 2.

Este repo está en **Fase 1 (MVP en curso)**: monorepo, motor puro verificado
contra fuentes publicadas (`BASES.md`) y app Expo con drills jugables.

## Estado

- `packages/engine`: Hi-Lo, KO, Omega II y Wong Halves; zapato con semilla; cuenta
  verdadera con redondeo hacia abajo (floor); evaluación de manos; estrategia básica 4–8 mazos
  (S17 y casos H17 de `BASES.md`) y matriz de referencia interna de 6 mazos; desviaciones
  Illustrious 18 + Fab 4 (Hi-Lo); acciones permitidas y manos posteriores a dividir;
  generador determinista de drills (incl. filtro por bloque de estrategia);
  maestría con decaimiento; rampa de apuestas provisional; FSRS-6 vía `ts-fsrs`.
- `packages/content`: 10 lecciones (Unidades 0, 1 y 2) en JSON con esquema estricto
  (`z.strictObject`): teoría ≤15 palabras por tarjeta y skill + criterio de
  maestría por ejercicio.
- `apps/mobile`: Expo SDK 58, Expo Router con 4 pestañas (Hoy, Práctica, Guía, Perfil),
  componente `Card` dibujado con Views, tablas de estrategia en Guía y estilos
  NativeWind. UI según el rediseño «casino nocturno»: onboarding (edad y meta),
  Hoy con fieltro y nodos, Práctica, Camino, Sistemas, Guía con celdas de color
  y Perfil con logros. Los drills (valor relámpago, cancela el par, cuenta
  corrida, ¿qué jugada?, cuenta el mazo y cuenta la ronda) ya corren con el
  motor `generateExercises`, con pantalla de error explicado y resultado.
  Persistencia mínima local (expo-sqlite/kv-store vía zustand): onboarding y
  meta una sola vez, XP y racha diarias, maestría por habilidad
  (`recordAttempt` del motor), récords por drill y estado real en Hoy,
  Práctica, Camino y Perfil. Repaso SRS real (`ts-fsrs`): cada jugada de
  estrategia crea/actualiza su tarjeta (fallo = Again, lenta = Hard,
  normal = Good; base 3 s) y el modo Repaso entrena solo las vencidas, con
  contador de pendientes en Práctica. Recordatorio local diario a las 20:00
  (permiso tras la primera lección; se cancela al cumplir la meta) y
  telemetría opt-in con contadores locales (sesiones, drills, lecciones).

Todavía no hay: SQLite/Drizzle (tablas relacionales), sync ni backend, mesa
simulada (Fase 2), ligas ni monetización.

## Stack de UI

Se evaluó NativeWind, React Native Reusables, Expo UI y Tamagui. La elección es
**NativeWind 4.2.7** con Tailwind CSS 3.4 y React Native Reanimated 4.7.1
(+ Worklets 0.13.3, Safe Area Context 5.11.1 y `react-native-css-interop` 0.2.7):
encaja con el stack ya usado, añade utilidades Tailwind sin imponer un sistema de
componentes ni un lenguaje de estilos propio, y el diseño de mesa/cartas sigue
siendo código propio.

- **React Native Reusables**: útil como fuente de primitivas copiadas, pero depende
  de NativeWind y su CLI está poco activo; no instala una capa nueva.
- **Expo UI**: primitivas nativas (SwiftUI/Compose) para ajustes, pickers y sheets;
  no sustituye las cartas ni la interfaz temática del juego.
- **Tamagui**: potente y excelente para design systems/universo web+nativo, pero
  añade compilador, configuración y un sistema de estilos propio; es complejidad
  extra para una app móvil-first con animaciones Reanimated propias.

Integrado: `global.css`, `tailwind.config.js`, `babel.config.js`,
`metro.config.js`, `nativewind-env.d.ts` y `src/components/ui/Button.tsx` usado en
Hoy. Se añadió `react-native-css-interop` como dependencia directa para que Metro
resuelva el runtime JSX de NativeWind en el monorepo.

## Verificado

```text
engine:    110 tests pass, 2315 expectativas
content:    11 tests pass, 96 expectativas
mobile:      5 tests pass (helpers de progreso, fuera de turbo)
typecheck:   engine, content y app sin errores (tsc + @expo/agent-cli)
export:      expo export --platform web correcto
device:      development build y release probados en un Redmi Note 13
             (splash e icono verificados en una compilación release)
```

## Estructura

```text
blackjack-counting-game/
├─ apps/mobile/            Expo Router: app/(tabs), src/components, src/theme,
│                         global.css, tailwind/babel/metro config, NativeWind
├─ packages/engine/        TS puro: cards, rng, counting, hand, strategy,
│                         deviations, betting, mastery, srs + tests
├─ packages/content/       Lecciones JSON (U0/U1/U2) y esquema Zod estricto
├─ package.json            Bun workspaces + Turborepo
├─ turbo.json
├─ BASES.md                 Bases verificadas + auditoría del código contra ellas
└─ DESIGN.md
```

## Comandos

```bash
bun install
bun run test             # engine + content (turbo)
bun run typecheck        # los 3 paquetes
cd apps/mobile && bun start                       # Expo Go / metro
cd apps/mobile && bunx expo start --dev-client    # con el development build
cd apps/mobile && bun run export:web
```

## Notas de diseño ya corregidas en código

- El zapato KO completo de 6 mazos termina en +4: la cuenta inicial es
  `4 - 4*decks` (−20) y el neto por mazo es +4 (el 7 cuenta +1). Verificado
  contra `BASES.md` §1 (auditoría 2026-12-24); antes el 7 valía 0 y el test
  asertaba el resultado incorrecto.
- Sin corazones ni energía; la racha es una sola regla (meta diaria).
- FSRS-6 con calificación automática (fallo = Again, lento = Hard, normal = Good).
- Sin cofres ni recompensas aleatorias.
- La cuenta verdadera redondea hacia abajo (floor, `BASES.md` §3);
  `decksRemaining <= 0` lanza `RangeError`.
- NativeWind 4.2.7 es la versión estable documentada para SDK 57; aquí se valida
  con SDK 58 por typecheck y export web. El development build de Android
  (`expo-dev-client`, paquete `games.conteo.blackjack`) está probado en el
  Redmi Note 13 (build local con JDK 17 + Gradle, `prebuild` CNG sin
  commitear `android/`); iOS aún no.

## Límites conocidos

- La estrategia no recalcula la tabla por número de mazos; está pensada para
  4–8 mazos y el MVP usa 6. Sus celdas S17 están contrastadas con Wizard of
  Odds (`BASES.md` §2); falta la matriz por combinación de reglas.
- `deviation` implementa Illustrious 18 + Fab 4 solo para Hi-Lo (con TC por
  floor); para KO, Omega II y Wong Halves lanza `UnsupportedSystemError` hasta
  verificar sus índices (`BASES.md` §4 y §7).
- La matriz interna cubre 6 mazos S17/DAS/rendición tardía; los cambios de
  rendición, H17 y sin DAS tienen tests propios, pero no una matriz por combinación.
  Las celdas de la Guía se contrastaron con Wizard of Odds (ver `BASES.md` §2);
  falta la matriz completa por combinación de reglas.
- No hay base de datos relacional ni sync: el progreso persiste en local
  (kv-store) y no sale del dispositivo; la telemetría es opt-in y local por ahora.
- El recordatorio diario (20:00) está programado y verificado en el sistema
  (`dumpsys alarm`); su entrega real con el ahorro de batería del Redmi
  (MIUI puede diferir la alarma hasta ~1 h) sigue pendiente de una noche completa.

## Publicación: prueba cerrada (pendiente de cuentas)

Perfiles en `apps/mobile/eas.json` (`development`, `preview` APK interno,
`production` AAB). Sin credenciales todavía; al enrolar la cuenta:

1. `bunx eas-cli login` + `eas build --profile production --platform android`
   (o build local firmado) y subida del AAB a Google Play Console.
2. Pista de prueba cerrada: reclutar 12–20 testers. Para cuentas nuevas de
   desarrollador, Google exige 12 testers durante 14 días antes de producción.
3. Evaluar los criterios de salida del MVP (`DESIGN.md` §11) con esos testers:
   8/12 completan la Unidad 1 sin ayuda; ≥5 con racha de 3 días; mazo exacto
   en ≤60 s tras la Unidad 1; ningún error conocido de conteo/estrategia.
4. Nombre y política de edad definitivos antes de la pública (icono y splash
   ya están definidos y verificados en release).

## Decisión abierta

El nombre sigue abierto. “Conteo” es el nombre temporal del repo/app.

## Licencia

MIT — ver [`LICENSE`](LICENSE).