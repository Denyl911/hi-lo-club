# Bases verificadas

Conteo, estrategia y aprendizaje · consultado en diciembre de 2026

## Resumen

| Base | Estado |
|---|---|
| Valores Hi-Lo, KO, Omega II, Wong Halves | Coinciden con fuentes publicadas |
| Tablas de la Guía (S17, DAS, rendición tardía) | 310 comprobaciones, 0 diferencias |
| Illustrious 18 y Fab 4 (Hi-Lo) | Confirmados para 6 mazos S17 |
| Redondeo de cuenta verdadera en v0.2 | Estaba mal: debe ser hacia abajo (floor) |
| Repaso espaciado y práctica de recuperación | Evidencia sólida, pero no específica de blackjack |
| Gamificación | Efecto modesto |
| Umbrales de velocidad | Sin respaldo; son hipótesis |

## 1. Sistemas de conteo

| Sistema | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10–K | A | BC / PE / IC |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Hi-Lo | +1 | +1 | +1 | +1 | +1 | 0 | 0 | 0 | −1 | −1 | .97 / .51 / .76 |
| KO | +1 | +1 | +1 | +1 | +1 | +1 | 0 | 0 | −1 | −1 | .98 / .55 / .78 |
| Omega II | +1 | +1 | +2 | +2 | +2 | +1 | 0 | −1 | −2 | 0 | .92 / .67 / .85 |
| Wong Halves | +0.5 | +1 | +1 | +1.5 | +1 | +0.5 | 0 | −0.5 | −1 | −1 | .99 / .57 / .72 |

BC mide la utilidad para apostar, PE para decidir jugadas e IC para el seguro. Las cifras salen de [fuentes secundarias](https://blackjack-helper-project2026.vercel.app/learn/counting); las de Hi-Lo coinciden con [otra](https://www.actionnetwork.com/casino/blackjack/how-to-count-cards).

- KO empieza en 4 − 4 × mazos ([referencia](https://rubyquiz.com/quiz152.html)): −20 con 6 mazos. No usa cuenta verdadera.
- Omega II deja el as en 0; para apostar mejor necesita [conteo aparte de ases](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8651870).
- Empezar por Hi-Lo es razonable: es simple, muy usado y sus índices están bien documentados.

## 2. Estrategia básica

Contrasté cada celda de las tres pantallas de Guía con las [reglas en texto de Wizard of Odds](https://wizardofodds.com/games/blackjack/strategy/4-decks/) (4–8 mazos, S17, DAS, rendición tardía). No hay diferencias.

Con H17 cambia: rendirse con 15, 8-8 y 17 contra A; doblar 11 contra A, A,7 contra 2 y A,8 contra 6. El motor necesita una tabla por reglas.

## 3. Cuenta verdadera

TC = cuenta corrida ÷ mazos restantes, redondeada hacia abajo: −1.5 pasa a −2. v0.2 decía truncar hacia cero, y eso cambia jugadas con cuentas negativas. [QFIT](https://www.qfit.com/CalculatingTrueCounts.htm) indica que truncar es algo peor; los índices deben usar [la misma convención](https://www.countingedge.com/blackjack-players/don-schlesinger/the-illustrious-18-card-counting-indices/) con la que se generaron.

Propuesta: estimar los mazos restantes al medio mazo.

## 4. Desviaciones Hi-Lo

Listas de Schlesinger [reproducidas por Wizard of Odds](https://wizardofodds.com/games/blackjack/card-counting/high-low/). Con TC igual o mayor que el índice se aplica la columna «Jugada»; por debajo, la alternativa.

| Mano | Índice | Jugada | Alternativa |
|---|---|---|---|
| Seguro | +3 | Tomar | Rechazar |
| 16 vs 10 | 0 | Plantarse | Pedir |
| 15 vs 10 | +4 | Plantarse | Pedir |
| 10,10 vs 5 | +5 | Dividir | Plantarse |
| 10,10 vs 6 | +4 | Dividir | Plantarse |
| 10 vs 10 | +4 | Doblar | Pedir |
| 12 vs 3 | +2 | Plantarse | Pedir |
| 12 vs 2 | +3 | Plantarse | Pedir |
| 11 vs A | +1 | Doblar | Pedir |
| 9 vs 2 | +1 | Doblar | Pedir |
| 10 vs A | +4 | Doblar | Pedir |
| 9 vs 7 | +3 | Doblar | Pedir |
| 16 vs 9 | +5 | Plantarse | Pedir |
| 13 vs 2 | −1 | Plantarse | Pedir |
| 12 vs 4 | 0 | Plantarse | Pedir |
| 12 vs 5 | −2 | Plantarse | Pedir |
| 12 vs 6 | −1 | Plantarse | Pedir |
| 13 vs 3 | −2 | Plantarse | Pedir |

Fab 4 (rendirse si TC ≥ índice): 14 vs 10 (+3), 15 vs 10 (0), 15 vs 9 (+2), 15 vs A (+1).

- Si se puede rendir, la rendición tiene prioridad sobre plantarse.
- Las fuentes no siempre coinciden: [una](https://www.casinoguardian.co.uk/blackjack/blackjack-illustrious-18/) pone +3 en 12 contra 4. Fijar una sola referencia y probar cada índice en −1, exacto y +1.

## 5. Lo que el conteo puede lograr

- En condiciones buenas (6 mazos, penetración 75%, apuestas 1–12) la ventaja ronda [0.5–1.5%](https://www.deucescracked.com/casino/blackjack/card-counting-guide), con mucha varianza.
- La [penetración](https://www.lasvegasadvisor.com/gambling-with-an-edge/why-penetration-matters/) pesa mucho en el resultado.
- Con barajadoras continuas o blackjack online por generador aleatorio, [no sirve](https://www.gambling.com/us/online-casinos/strategy/card-counting-what-it-is-and-how-it-works).

## 6. Aprendizaje

| Método | Evidencia | Decisión |
|---|---|---|
| Recuperación espaciada | g = 0.74 frente a práctica concentrada ([Latimier 2021](https://link.springer.com/10.1007/s10648-020-09572-8)); en matemáticas, [g = 0.28](https://eric.ed.gov/?id=EJ1478558) | Repaso diario |
| Intercalado | g = 0.42 de media, [muy variable](https://pmc.ncbi.nlm.nih.gov/articles/PMC10950551) y a veces negativo | Primero por bloques, luego mezclar |
| FSRS | Predice el olvido mejor que SM-2 en [tarjetas de Anki](https://expertium.github.io/Benchmark.html); sin pruebas en blackjack | Usarlo entre días y registrar todo para evaluarlo |
| Práctica deliberada | Explica cerca del [26% de las diferencias en juegos](https://pubmed.nih.gov/24986855/); [cifra debatida](https://link.springer.com/article/10.1007/s12144-021-02326-x) | Drills con retroalimentación sobre el punto débil |
| Gamificación | [Efectos positivos pero modestos](https://link.springer.com/article/10.1007/s10648-019-09498-w), menos estables en conducta | Medir aprendizaje, no solo retención |

Calificar por tiempo de respuesta y repetir dentro de la sesión hasta acertar son hipótesis de diseño.

## 7. Pendiente de verificar

- KO: cuenta clave, seguro e índices, con el libro de Vancura y Fuchs.
- Índices de Omega II, Wong Halves y reglas H17.
- Rampas de apuesta y riesgo de ruina, mediante simulación.
- Umbrales de velocidad y maestría: calibrar con testers.
- No encontré estudios sobre cómo se aprende a contar cartas; la búsqueda fue breve.

## 8. Auditoría del código contra estas bases

Verificación del 2026-12-24: `bun run test` (108 tests del motor, 0 fallos) y
`bun run typecheck` en los 3 paquetes, sin errores. Cobertura por área:

### Correcto antes de la auditoría (sin cambios)

- Valores Hi-Lo (§1) y cuenta inicial KO `4 − 4 × mazos` (−20 con 6 mazos).
- Omega II con conteo aparte de ases (`sideCounts: ['A']`).
- Tablas S17/DAS/rendición tardía: los patrones de `strategy.test.ts`
  (16 totales duros + 8 suaves + 10 pares × 10 dealers = 340 celdas) coinciden
  con las filas agregadas de la Guía; la Guía se contrastó con Wizard of Odds
  en §2 (310 comprobaciones, 0 diferencias).
- Seguro Hi-Lo con TC ≥ +3.
- FSRS-6 (`ts-fsrs`) con registro de respuestas y decaimiento en `mastery.ts`;
  los umbrales de velocidad de `DESIGN.md` quedan como hipótesis (§6, §7).

### Incorrecto y corregido en esta auditoría

| # | Hallazgo | Corrección |
|---|---|---|
| 1 | KO: el 7 valía 0 (era copia de Hi-Lo); zapato completo terminaba en −20 | 7 = +1; el zapato completo termina en +4 (IRC −20 + neto +24). El test asertaba el valor erróneo y se corrigió |
| 2 | Omega II: 4/5/6 valían +1 y el 7 valía 0 | 4/5/6 = +2, 7 = +1 (§1) |
| 3 | Wong Halves: 4/5/6/7 = 1.5/2/1.5/1 y A = −0.5 (desbalanceado) | 4/6 = +1, 5 = +1.5, 7 = +0.5, A = −1 (§1); queda balanceado |
| 4 | Cuenta verdadera truncaba hacia cero (§3 decía floor) | `trueCount` usa `Math.floor`; −7/2 pasa de −3 a −4. Los índices de desviación asumen esta convención |
| 5 | H17 solo cambiaba 11 vs A | Añadidos los casos de §2: rendirse con 15 y 17 duros contra A, doblar A,7 contra 2 y A,8 contra 6. S17 no cambia |
| 6 | `deviation()` devolvía siempre `null` (sin implementar) | Implementados Illustrious 18 (17 filas) + Fab 4 con prioridad de rendición sobre plantarse, solo Hi-Lo con TC (floor). Probados en índice−1, exacto y +1 |

El índice 12 vs 4 queda fijado en 0 (referencia única: Schlesinger vía Wizard
of Odds), no en +3 como en la fuente alternativa citada en §4.

### Pendiente de verificar (sin cambios, según §7)

- Índices y seguro de KO, Omega II y Wong Halves: `deviation()` y
  `takeInsurance()` lanzan `UnsupportedSystemError` para esos sistemas.
- Matriz de estrategia por combinación de reglas (H17 más allá de los casos
  de §2, sin DAS, sin rendición, pago 6:5): hay tests por cambio, no por cruce.
- Rampas de apuesta y riesgo de ruina: la rampa actual de `betting.ts` es
  provisional (declarado en su comentario) y no está verificada por simulación.
- Umbrales de velocidad/maestría y calificar por tiempo de respuesta: hipótesis
  sin respaldo (§6); calibrar con testers registrando respuestas.
- Estimación de mazos restantes al medio mazo (§3): propuesta no implementada;
  `trueCount` recibe el valor exacto del llamador.
