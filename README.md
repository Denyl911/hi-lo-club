# Hi-Lo Club

Juego móvil para aprender a contar cartas en blackjack. Las sesiones duran
3–5 minutos. El progreso se mide ejercicio a ejercicio (precisión y velocidad)
y el repaso es repetición espaciada (FSRS). Es una app educativa: fichas
ficticias, sin dinero real ni enlaces a casinos.

## Descargar

Demo web jugable: <https://denyl911.github.io/hi-lo-club> (build automática
con GitHub Actions en cada push a `master` que toque la app o el contenido).

APK pre-alfa en [GitHub Releases](https://github.com/Denyl911/hi-lo-club/releases)
(`v0.1.0-prealpha`). Solo Android (iOS no está probado). Lleva firma de
depuración local: se instala sin problemas, pero tendrás que desinstalarlo
cuando publiquemos la versión firmada oficialmente.

## Qué incluye

- **Motor** (`packages/engine`): Hi-Lo, KO, Omega II y Wong Halves; zapato con
  semilla, cuenta verdadera con floor, estrategia básica 4–8 mazos, desviaciones
  Illustrious 18 + Fab 4 (Hi-Lo), generador de drills, maestría y FSRS-6.
- **Contenido** (`packages/content`): 10 lecciones (Unidades 0–2) en JSON con
  esquema Zod estricto; teoría de hasta 15 palabras por tarjeta y un skill
  con su maestría por ejercicio.
- **App** (`apps/mobile`): Expo + Expo Router, 4 pestañas (Hoy, Práctica, Guía,
  Perfil), onboarding, Camino con drills conectados al motor, repaso SRS de
  tarjetas vencidas, persistencia local, recordatorio diario 20:00 y
  telemetría opt-in.

Todavía no hay: mesa simulada (Fase 2), backend/sync, ligas ni monetización.

## Estructura

```text
hi-lo-club/
├─ apps/mobile/      App Expo (absorbe UI, pantallas y persistencia)
├─ packages/engine/  Motor puro de blackjack y conteo (+ tests)
├─ packages/content/ Lecciones JSON y esquema Zod
├─ BASES.md          Bases verificadas (conteo, estrategia, desviaciones, apuestas)
└─ DESIGN.md         Diseño del producto y criterios de salida
```

## Desarrollo

```bash
bun install
bun run test             # engine + content
bun run typecheck        # los 3 paquetes
cd apps/mobile && bun start                       # Metro
cd apps/mobile && bunx expo start --dev-client    # con development build
cd apps/mobile && bun run export:web
```

Build release local (JDK 17): `bunx expo prebuild --platform android`, luego
`./gradlew assembleRelease` en `apps/mobile/android`
(`android/` lo genera CNG; no se guarda en el repositorio).

## Límites conocidos

- Desviaciones solo verificadas para Hi-Lo; en KO, Omega II y Wong Halves
  `deviation` lanza `UnsupportedSystemError`.
- La tabla de estrategia es para 6 mazos S17 (contrastada con Wizard of Odds,
  ver `BASES.md`); falta la matriz por combinación de reglas.
- Sin backend: el progreso vive solo en el dispositivo. El recordatorio de
  las 20:00 puede llegar ~1 h tarde por el ahorro de batería (MIUI).

## Licencia

MIT — ver [`LICENSE`](LICENSE).
