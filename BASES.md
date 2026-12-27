# Bases verificadas

Conteo, estrategia y aprendizaje · diciembre de 2026

## Nota metodológica

La evidencia se clasifica en cuatro niveles, en orden decreciente de solidez:

1. **Derivación**: resultado obtenido por cálculo directo o reproducido mediante el código del motor (`packages/engine`) y sometido a la batería de pruebas.
2. **Fuente primaria**: artículo revisado por pares o monografía en la que se originó el resultado (Thorp, Wong, Schlesinger, Vancura & Fuchs).
3. **Referencia secundaria reproducible**: fuente que reproduce datos primarios con trazabilidad suficiente para el contraste celda a celda (Wizard of Odds, QFIT, Action Network).
4. **Hipótesis de diseño**: decisión sin respaldo empírico localizado, sujeta a calibración mediante datos de uso registrados.

Los valores procedentes de fuentes primarias no contrastadas página a página con la edición impresa se clasifican como **pendientes de contraste directo** (§11) y no se presentan como verificados en la fuente primaria.

## Resumen

| Base | Estado |
|---|---|
| Valores Hi-Lo, KO, Omega II, Wong Halves | Concordantes con las fuentes publicadas |
| Tablas de la Guía (S17, DAS, rendición tardía) | 310 comprobaciones, 0 diferencias |
| Illustrious 18 y Fab 4 (Hi-Lo) | Confirmados para 6 mazos, S17 |
| Redondeo de la cuenta verdadera | Hacia abajo (*floor*); la truncación hacia cero de la versión 0.2 es incorrecta |
| Repaso espaciado y práctica de recuperación | Evidencia sólida, no específica del blackjack (Cepeda et al., 2006; Roediger & Butler, 2011) |
| Gamificación | Efecto positivo de magnitud modesta (Sailer & Homner, 2020) |
| Umbrales de velocidad | Sin respaldo empírico; se formulan como hipótesis |
| Carta faltante en sistemas balanceados | Valor igual al opuesto de la cuenta corrida cuando falta exactamente una carta: consecuencia de la suma nula por mazo (§10.1) |
| Seguro: punto de equilibrio | *p* = 1/3 (§10.2); el índice TC ≥ +3 es empírico (Schlesinger) |
| Trazabilidad de las lecciones | Correspondencia entre cada afirmación y su fuente primaria, derivación o condición de hipótesis en §9 |

## 1. Sistemas de conteo

| Sistema | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10–K | A | BC / PE / IC |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Hi-Lo | +1 | +1 | +1 | +1 | +1 | 0 | 0 | 0 | −1 | −1 | .97 / .51 / .76 |
| KO | +1 | +1 | +1 | +1 | +1 | +1 | 0 | 0 | −1 | −1 | .98 / .55 / .78 |
| Omega II | +1 | +1 | +2 | +2 | +2 | +1 | 0 | −1 | −2 | 0 | .92 / .67 / .85 |
| Wong Halves | +0.5 | +1 | +1 | +1.5 | +1 | +0.5 | 0 | −0.5 | −1 | −1 | .99 / .56 / .72 |

BC cuantifica la correlación del sistema con el tamaño óptimo de apuesta, PE su correlación con las decisiones de juego y IC con la decisión de seguro. Los valores y las cifras BC/PE/IC de la tabla proceden de una referencia secundaria ([Action Network](https://www.actionnetwork.com/casino/blackjack/how-to-count-cards)). Las cifras correspondientes a Wong Halves difieren en una centésima entre fuentes secundarias (PE = .57 en una referencia retirada por inexistencia —dirección muerta verificada—, .56 en la referencia vigente); se adopta .56 y el valor se mantiene como pendiente de contraste con las tablas de Schlesinger y Wong (§7, §11). El resto de cifras BC/PE/IC coincide entre ambas referencias.

Procedencia primaria de cada sistema (contraste con la edición impresa pendiente, §11):

- **Hi-Lo**: Thorp, *Beat the Dealer* (1962; revisión de 1966) y Wong, *Professional Blackjack* (1980). El fundamento es la composición del zapato: a medida que se retiran cartas bajas, aumenta la proporción de cartas altas y ases en el resto del zapato.
- **KO**: Vancura & Fuchs, *Knock-Out Blackjack* (1998). Pendiente: cuenta clave, seguro e índices (§7).
- **Omega II y Wong Halves**: Wong, *Professional Blackjack* (1980). Pendiente: índices por sistema (§7).
- **Marco matemático**: Griffin, *The Theory of Blackjack* (1979) y Epstein, *The Theory of Gambling and Statistical Logic* (1967), relativos a la enumeración exacta y la programación dinámica sobre la composición del zapato, de las que derivan tanto la estrategia básica como los coeficientes BC/PE/IC. Hasta completar dicho contraste, las cifras BC/PE/IC se tratan como datos secundarios.

El sistema KO se inicia en 4 − 4 × mazos ([referencia](https://rubyquiz.com/quiz152.html)), es decir, −20 con seis mazos, y no emplea cuenta verdadera. Omega II asigna valor 0 al as, por lo que requiere un conteo lateral de ases para la estimación de la ventaja ([patente](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8651870)). La adopción de Hi-Lo como sistema inicial se justifica por su simplicidad, su difusión y la disponibilidad de índices documentados.

**Balanceo.** La suma de los valores de los 52 rangos de un mazo (cuatro cartas por rango) es 0 en Hi-Lo, Omega II y Wong Halves, y +4 por mazo en KO. En un zapato completo de seis mazos, la cuenta corrida final es 0 en los sistemas balanceados y +4 en KO (cuenta inicial −20 más neto +24), resultados reproducidos por el motor. De este invariante se derivan las afirmaciones «un mazo completo suma 0» (u0-l1, u1-l3) y «la carta oculta vale el opuesto de la cuenta de las cartas vistas» (u1-l4), válidas únicamente para sistemas balanceados cuando falta exactamente una carta (§10.1).

## 2. Estrategia básica

Las tres tablas de la Guía fueron contrastadas celda a celda con las [reglas en texto de Wizard of Odds](https://wizardofodds.com/games/blackjack/strategy/4-decks/) para 4–8 mazos, S17, DAS y rendición tardía, sin diferencias en ninguna de las 310 celdas comprobadas.

Bajo H17 la tabla difiere en los siguientes casos: rendición con 15, 8-8 y 17 duros contra A; doble con 11 contra A, A-7 contra 2 y A-8 contra 6. En consecuencia, el motor requiere una tabla por conjunto de reglas.

## 3. Cuenta verdadera

La cuenta verdadera se define como TC = cuenta corrida ÷ mazos restantes, con redondeo hacia abajo: −1,5 se convierte en −2. La truncación hacia cero adoptada en la versión 0.2 altera las decisiones con cuentas negativas. [QFIT](https://www.qfit.com/CalculatingTrueCounts.htm) señala que la truncación es inferior en rendimiento; los índices deben aplicarse con [la convención](https://www.countingedge.com/blackjack-players/don-schlesinger/the-illustrious-18-card-counting-indices/) empleada en su generación.

Se propone estimar los mazos restantes con resolución de medio mazo.

## 4. Desviaciones Hi-Lo

Las listas proceden de Schlesinger, [reproducidas por Wizard of Odds](https://wizardofodds.com/games/blackjack/card-counting/high-low/). Cuando la cuenta verdadera es igual o superior al índice corresponde la acción indicada en la columna «Jugada»; en caso contrario, la alternativa de la estrategia básica.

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

Fab 4 (rendición si TC ≥ índice): 14 vs 10 (+3), 15 vs 10 (0), 15 vs 9 (+2), 15 vs A (+1).

Cuando la rendición está permitida, esta tiene prioridad sobre la acción de plantarse. Las fuentes secundarias no siempre coinciden: [una de ellas](https://www.casinoguardian.co.uk/blackjack/blackjack-illustrious-18/) asigna +3 al índice de 12 contra 4. Se fija una única referencia (Schlesinger vía Wizard of Odds) y cada índice se somete a prueba en los valores índice−1, índice e índice+1.

## 5. Alcance del conteo

- En condiciones favorables (seis mazos, penetración del 75 %, progresión de apuestas 1–12) la ventaja se estima en el intervalo [0,5–1,5 %](https://www.deucescracked.com/casino/blackjack/card-counting-guide), con varianza elevada. Dicha estimación se considera condicional hasta su reproducción mediante simulación propia (§10.6).
- La [penetración](https://www.lasvegasadvisor.com/gambling-with-an-edge/why-penetration-matters/) es el principal determinante del resultado tras las reglas.
- Con barajadoras continuas o con blackjack en línea basado en generador aleatorio, el conteo carece de valor predictivo (§10.5) ([referencia](https://www.gambling.com/us/online-casinos/strategy/card-counting-what-it-is-and-how-it-works)).

## 6. Aprendizaje

| Método | Evidencia | Aplicación en el diseño |
|---|---|---|
| Repaso espaciado | Cepeda et al. (2006), *Psychological Bulletin* 132(3), 354–380 (839 evaluaciones en 317 experimentos, 184 artículos), síntesis cuantitativa del efecto de la práctica distribuida; el intervalo óptimo depende del plazo de retención (Cepeda et al., 2009). Latimier et al. (2021) informan *g* = 0,74 ([referencia](https://link.springer.com/10.1007/s10648-020-09572-8)); en matemáticas, *g* = 0,28 ([referencia](https://eric.ed.gov/?id=EJ1478558)) | Repaso diario gestionado por FSRS, con intervalos dependientes del plazo de retención; no existe un intervalo universal de un día |
| Práctica de recuperación | Roediger & Karpicke (2006) y Karpicke & Roediger (2008, *Science*): la recuperación supera al reestudio a largo plazo, aun cuando el rendimiento inmediato sea inferior; revisión en Roediger & Butler (2011). Dunlosky et al. (2013) clasifican la práctica de recuperación y la práctica distribuida como técnicas de utilidad alta | Cada ejercicio exige la respuesta antes de mostrarla (introducción por teclado o selector, no por adivinación entre opciones) y proporciona retroalimentación inmediata tras el error, dado que la recuperación sin retroalimentación puede consolidar el error |
| Intercalado | Media *g* = 0,42, con [variabilidad elevada](https://pmc.ncbi.nlm.nih.gov/articles/PMC10950551) y efectos ocasionalmente negativos | Adquisición inicial por bloques y mezcla posterior |
| FSRS | Superior a SM-2 en la predicción del olvido sobre [tarjetas de Anki](https://expertium.github.io/Benchmark.html); sin estudios en el dominio del blackjack | Aplicación entre sesiones y registro sistemático de respuestas para su evaluación |
| Práctica deliberada | Explica aproximadamente el [26 % de las diferencias interindividuales en juegos](https://pubmed.nih.gov/24986855/); magnitud [debatida](https://link.springer.com/article/10.1007/s12144-021-02326-x) | Ejercicios con retroalimentación dirigidos al punto débil |
| Gamificación | [Efectos positivos pero modestos](https://link.springer.com/article/10.1007/s10648-019-09498-w), menos estables en las medidas conductuales | Medición del aprendizaje además de la retención |

La calificación en función del tiempo de respuesta y la repetición dentro de la misma sesión hasta alcanzar el acierto se formulan como hipótesis de diseño.

Debe distinguirse entre rendimiento durante la práctica y aprendizaje retenido (Soderstrom, Kerr & Bjork, 2015): la precisión y el tiempo de respuesta observados en una sesión no equivalen a retención a largo plazo, y la práctica asistida (guía visible) o repetida hasta el acierto puede elevar el rendimiento sin garantizar la retención. En consecuencia, el modelo de dominio distingue la maestría en sesión —automaticidad en la ejecución— del repaso espaciado mediante FSRS entre sesiones —persistencia del recuerdo—. Los umbrales de velocidad de `DESIGN.md` corresponden al primer constructo; solo el segundo justifica afirmaciones sobre retención.

Correspondencia entre tipo de ejercicio y estrategia de aprendizaje (detalle por lección en §9):

| Ejercicio | Estrategia aplicada | Respaldo |
|---|---|---|
| `value-rapid`, `cancel-pair` | Recuperación con retroalimentación inmediata | Roediger & Butler (2011); Dunlosky et al. (2013) |
| `count-sequence`, `count-shoe` | Recuperación cronometrada orientada a la automaticidad | Hipótesis: no se han localizado estudios sobre el aprendizaje del conteo (§7); el cronómetro mide automaticidad, no memoria declarativa |
| `strategy` por bloques y mezclado posterior | Bloques → intercalado | Dunlosky et al. (2013), utilidad moderada del intercalado; efecto muy variable (§6) |
| Repaso entre sesiones | Práctica espaciada (FSRS) | Cepeda et al. (2006, 2009); FSRS: resultados en tarjetas de Anki, sin estudios en blackjack |
| XP, racha, estrellas | Gamificación | Sailer & Homner (2020): efecto positivo modesto; medición del aprendizaje además de la retención |

## 7. Cuestiones pendientes de verificación

- KO: cuenta clave, seguro e índices, conforme a Vancura & Fuchs (1998); contraste directo con la edición impresa pendiente (§11).
- Índices de Omega II y Wong Halves, variantes bajo H17 y contraste página a página de BC/PE/IC y de los Illustrious 18 con Schlesinger y Wong.
- Rampas de apuesta y riesgo de ruina, mediante simulación propia conforme al protocolo de §10.6. Hasta su ejecución con semilla, reglas, penetración y rampas declaradas y con intervalos de confianza, la ventaja de §5 y la rampa de `betting.ts` tienen carácter condicional y provisional.
- Umbrales de velocidad y maestría: calibración empírica con participantes.
- No se han localizado estudios sobre el aprendizaje del conteo de cartas. La literatura sobre memoria y recuperación es transferible, pero su aplicación a este dominio constituye inferencia y no evidencia directa (§6, §9).

## 8. Auditoría del código frente a estas bases

Registro de la auditoría de 2026-12-24: `bun run test` (108 pruebas del motor, 0 fallos) y `bun run typecheck` en los tres paquetes, sin errores.

### 8.1. Conformidad anterior a la auditoría

- Valores Hi-Lo (§1) y cuenta inicial de KO, `4 − 4 × mazos` (−20 con seis mazos).
- Omega II con conteo lateral de ases (`sideCounts: ['A']`).
- Tablas S17/DAS/rendición tardía: los patrones de `strategy.test.ts` (16 totales duros + 8 suaves + 10 pares × 10 cartas del crupier = 340 celdas) coinciden con las filas agregadas de la Guía; la Guía fue contrastada con Wizard of Odds en §2 (310 comprobaciones, 0 diferencias).
- Seguro Hi-Lo con TC ≥ +3.
- FSRS-6 (`ts-fsrs`) con registro de respuestas y decaimiento temporal en `mastery.ts`; los umbrales de velocidad de `DESIGN.md` mantienen la condición de hipótesis (§6, §7).

### 8.2. No conformidades corregidas

| N.º | Hallazgo | Corrección |
|---|---|---|
| 1 | KO: el 7 tenía valor 0 (equivalente a Hi-Lo) y el zapato completo concluía en −20 | 7 = +1; el zapato completo concluye en +4 (IRC −20 + neto +24). La prueba que afirmaba el valor erróneo fue corregida |
| 2 | Omega II: 4, 5 y 6 valían +1 y el 7 valía 0 | 4/5/6 = +2, 7 = +1 (§1) |
| 3 | Wong Halves: 4/5/6/7 = 1,5/2/1,5/1 y A = −0,5 (sistema desbalanceado) | 4/6 = +1, 5 = +1,5, 7 = +0,5, A = −1 (§1); el sistema resulta balanceado |
| 4 | La cuenta verdadera truncaba hacia cero (§3 prescribe *floor*) | `trueCount` emplea `Math.floor`; −7/2 pasa de −3 a −4. Los índices de desviación presuponen esta convención |
| 5 | H17 modificaba únicamente 11 vs A | Se incorporaron los casos de §2: rendición con 15 y 17 duros contra A, doble con A-7 contra 2 y A-8 contra 6. S17 permanece sin cambios |
| 6 | `deviation()` devolvía siempre `null` (sin implementar) | Se implementaron los Illustrious 18 (17 filas) y los Fab 4, con prioridad de la rendición sobre plantarse, limitados a Hi-Lo con TC en *floor*. Las pruebas cubren índice−1, índice exacto e índice+1 |

El índice de 12 vs 4 queda fijado en 0, conforme a la referencia única adoptada —Schlesinger vía Wizard of Odds—, y no en +3, valor de la referencia alternativa citada en §4.

### 8.3. Pendiente de verificación (sin cambios, según §7)

- Índices y seguro de KO, Omega II y Wong Halves: `deviation()` y `takeInsurance()` lanzan `UnsupportedSystemError` para dichos sistemas.
- Matriz de estrategia por combinación de reglas (H17 más allá de los casos de §2, sin DAS, sin rendición, pago 6:5): existen pruebas por modificación aislada, no por cruce de reglas.
- Rampas de apuesta y riesgo de ruina: la rampa de `betting.ts` es provisional, según se declara en su comentario, y no ha sido verificada por simulación.
- Umbrales de velocidad y maestría, y calificación en función del tiempo de respuesta: hipótesis sin respaldo (§6); su calibración requiere el registro de respuestas.
- Estimación de los mazos restantes con resolución de medio mazo (§3): propuesta no implementada; `trueCount` recibe el valor exacto proporcionado por quien invoca la función.

## 9. Trazabilidad: correspondencia entre lecciones, afirmaciones y fuentes

Verificación de 2026-12-27: `bun run test`, 110 pruebas del motor y pruebas de contenido, 0 fallos. Se emplean las categorías siguientes: *confirmado por derivación* (resultado de §10 o suma aritmética directa), *confirmado por contraste* (celda o valor cotejado con el motor y con la referencia), *fuente primaria* (procedencia en monografía o artículo, §11) e *hipótesis* (decisión de diseño sin evidencia específica, declarada como tal y sujeta a calibración).

| Lección | Contenido | Respaldo | Estado |
|---|---|---|---|
| u0-l1 Qué es contar | Valores Hi-Lo 2–6:+1, 7–9:0, 10–A:−1; el mazo completo suma 0; emisión inmediata del valor de cada carta | Valores: Thorp y Wong (§1). Suma nula: §10.1. Emisión inmediata: automaticidad, hipótesis | Confirmado / Fuente primaria / Hipótesis |
| u0-l2 Cuándo funciona | Ventaja del 0,5–1,5 % únicamente con estrategia básica, apuestas variables y el 75 % del zapato jugado; ausencia de valor del conteo en barajadoras continuas y en línea; pago 6:5 inferior a 3:2; posibilidad de expulsión; prohibición de dispositivos en Nevada (NRS 465.075) | Ventaja: §5 (secundaria), condicional, pendiente de simulación propia (§10.6). Barajadora continua y RNG: §10.5, argumento de información. Pago 6:5: §10.4, dirección confirmada, magnitud no cuantificada. Dispositivos: estatuto citado en `DESIGN.md` §0.3 | Mixto: el intervalo 0,5–1,5 % no debe presentarse como constante |
| u1-l1 Valores | 2–6 suman +1 («queda una proporción mayor de cartas altas»); 10–A suman −1 | Composición del zapato (Thorp y Wong); valores implementados en el motor | Confirmado |
| u1-l2 Pares que se cancelan | Un +1 y un −1 se cancelan; el par admite únicamente los valores −2, −1, 0, +1, +2 (cinco respuestas) | Aritmética (§10.1); el conjunto de cinco respuestas corrige el diseño de la versión 0.1 (`DESIGN.md` §0.2) | Confirmado |
| u1-l3 Cuenta corrida | Suma secuencial de los valores; la cuenta regresa a 0 al concluir el mazo | Definición de cuenta corrida y §10.1 | Confirmado |
| u1-l4 Cuenta el mazo | Con una carta oculta, su valor es el opuesto de la cuenta de las visibles; metas de <60 s y, posteriormente, <40 s por mazo | Inferencia del invariante de balanceo (§10.1), aplicable solo a sistemas balanceados con exactamente una carta oculta; no aplicable a KO. Metas temporales: hipótesis sin respaldo (§6) | Confirmado / Hipótesis |
| u2-l1 Duros | Pedir 12 vs 2–3; plantarse con 13–16 vs 2–6 y 12 vs 4–6; doblar 9 vs 3–6, 10 vs 2–9 y 11 salvo contra A; rendición con 15 vs 10 y 16 vs 9/10/A | Tabla S17/DAS/rendición tardía contrastada celda a celda con Wizard of Odds (310 comprobaciones, §2) y con los patrones del motor (340 celdas, §8); origen en el cálculo exhaustivo (Thorp, 1961; Griffin, 1979) | Confirmado para seis mazos, S17, DAS y rendición tardía; fuera de alcance: H17 y ausencia de DAS (§2, §8) |
| u2-l2 Suaves | Doble con A-2/A-3 vs 5–6; con A-7, plantarse vs 2, 7 y 8, doblar vs 3–6 y pedir vs 9–A; plantarse siempre con A-8 y A-9 | Ídem u2-l1 (tabla de suaves) | Confirmado en el mismo alcance |
| u2-l3 Pares | División siempre de ases y ochos; nunca de cincos ni de 10,10; nueves salvo contra 7, 10 y A | Ídem u2-l1 (tabla de pares) | Confirmado en el mismo alcance |
| u2-l4 Rendirse | La rendición limita la pérdida a media apuesta, únicamente con rendición tardía; rendición con 15 vs 10 y 16 vs 9/10/A; rendición con 8,8 contra A cuando la división no está permitida | Definición de rendición tardía y tabla (§2); el caso 8,8 vs A sin división se resuelve en el motor mediante `hardTotal(16)` y rendición | Confirmado en el mismo alcance |

Los ejercicios correspondientes a la Fase 2 (`DESIGN.md` §3) —cuenta verdadera (§3), apuestas (criterio de Kelly, §10.6, actualmente provisional) e Illustrious 18/Fab 4 (§4)— no se imparten hasta completar su verificación; el motor lanza `UnsupportedSystemError` fuera del sistema Hi-Lo (§8).

## 10. Derivaciones matemáticas

### 10.1. Balanceo y carta faltante

Cada mazo contiene cuatro cartas de cada uno de los 13 rangos. La suma de valores por mazo es, por tanto, 4 × Σ valor(rango):

| Sistema | Suma por mazo | Zapato completo (seis mazos) |
|---|---|---|
| Hi-Lo | 0 | Cuenta corrida final 0 |
| Omega II | 0 | Cuenta corrida final 0 |
| Wong Halves | 0 | Cuenta corrida final 0 |
| KO | +4 por mazo | IRC −20 + neto +24 = **+4** |

Corolario (u1-l4): en un sistema balanceado, RC(visibles) + valor(oculta) = 0, de donde valor(oculta) = −RC(visibles), siempre que falte exactamente una carta y no se haya producido una nueva barajadura. En KO, el corolario es valor(faltantes) = +4·mazos − RC(total).

### 10.2. Seguro: punto de equilibrio en *p* = 1/3

El seguro apuesta una unidad y abona dos si el crupier obtiene blackjack —probabilidad *p*— y pierde la unidad en caso contrario: EV = 2*p* − (1−*p*) = 3*p* − 1, nulo en *p** = 1/3. Con un as visible en un mazo completo nuevo, *p* = 16/51 ≈ 0,314 < 1/3 y EV ≈ −0,059 por unidad asegurada. La decisión solo es favorable cuando la composición restante eleva *p* a 1/3 o más; el índice Hi-Lo TC ≥ +3 (§4) constituye la regla empírica de Schlesinger para identificar dicha condición, y no una consecuencia del valor 16/51.

### 10.3. Cuenta verdadera y redondeo hacia abajo

TC = *floor*(RC / mazos restantes): 7/2 → 3 y −7/2 → **−4** (`trueCount`). Se adopta el redondeo hacia abajo —y no la truncación hacia cero— porque los índices de Schlesinger (§4) fueron generados con esa convención (§3); la mezcla de convenciones desplaza en una unidad los índices negativos (por ejemplo, 12 vs 5 en −2).

### 10.4. Pago 6:5 frente a 3:2

La diferencia entre ambos pagos se limita a lo abonado por el blackjack del jugador cuando el crupier no obtiene blackjack: el pago 6:5 reduce el cobro en 0,5 unidades por unidad apostada. El coste por mano es, por tanto, 0,5 · P(jugador BJ ∧ ¬crupier BJ). La dirección del efecto («paga menos», u0-l2) queda establecida; su magnitud depende del número de mazos y de las reglas, y no se cuantifica hasta disponer de la simulación de §10.6.

### 10.5. Barajadoras continuas y blackjack en línea: argumento informacional

El conteo solo resulta predictivo si las cartas ya vistas modifican la composición de las cartas por venir. Una barajadora continua reincorpora las cartas vistas al mazo y, en el blackjack en línea basado en generador aleatorio, cada reparto es independiente de los anteriores; en ambos casos la composición futura es independiente de la historia observada y la cuenta corrida carece de valor predictivo. En consecuencia, la penetración (§5) determina la fracción de información aprovechable antes de la siguiente barajadura.

### 10.6. Apuestas: criterio de Kelly y carácter provisional de la rampa

El criterio de Kelly (1956) consiste en apostar la fracción *f* de la banca que maximiza E[ln(1 + *f·X*)], lo que maximiza la tasa de crecimiento del logaritmo de la banca; para una apuesta de pago *b*-contra-1 con probabilidades *p* y *q*, la fracción óptima es *f** = (*bp* − *q*)/*b*. En blackjack, *p* depende de la composición (TC), de modo que una rampa fundamentada exige: (a) ventaja estimada por TC bajo un conjunto de reglas determinado; (b) fracción de Kelly aplicada —habitualmente ½ Kelly, por la varianza—; y (c) banca y riesgo de ruina declarados. La rampa implementada en `betting.ts` (1×/1,5×/2×/3×/4× en función del TC) no declara ninguno de los tres elementos y tiene, por tanto, carácter provisional (§8). El protocolo pendiente para fundamentarla —así como para contrastar el intervalo de ventaja de §5— consiste en una simulación con el motor (semilla fija, reglas y penetración declaradas, rampas comparadas, tamaño muestral amplio) que informe de la ventaja media con su intervalo de confianza y de la probabilidad de ruina para presupuestos dados. Hasta su ejecución, el contenido de u0-l2 mantiene la condición de estimación condicional.

## 11. Bibliografía primaria y estado de verificación

Se emplean dos estados. *Contrastado*: metadatos y resumen verificados en Crossref, OpenAlex, Europe PMC o PubMed. *Pendiente*: la edición impresa no ha sido contrastada página a página; en consecuencia, ningún valor procedente de estas obras se presenta como verificado en la fuente primaria.

| Fuente | Contenido fundamentado | Estado de verificación |
|---|---|---|
| Thorp, E. O. (1961). «A Favorable Strategy for Twenty-One». *Proceedings of the National Academy of Sciences* 47(1), 110–112. DOI 10.1073/pnas.47.1.110 | Primer análisis publicado: calculabilidad de la estrategia básica y ventaja por composición | Contrastado (Crossref) |
| Thorp, E. O. (1962; revisión de 1966). *Beat the Dealer*. Random House | Hi-Lo, cuenta verdadera y desviaciones por conteo | Pendiente de contraste página a página |
| Wong, S. H. (1980). *Professional Blackjack* | Hi-Lo, Omega II, Wong Halves e índices | Pendiente |
| Schlesinger, D. *Blackjack Attack* (edición revisada) | Illustrious 18, Fab 4 y simulaciones de ventaja y rampas | Pendiente (consulta actual vía Wizard of Odds) |
| Vancura, J. & Fuchs, R. (1998). *Knock-Out Blackjack*. Huntington Press | KO: cuenta inicial, cuenta clave, seguro e índices | Pendiente |
| Griffin, P. (1979). *The Theory of Blackjack*. Academic Press | Marco matemático: enumeración y correlaciones BC/PE/IC | Pendiente |
| Epstein, R. A. (1967). *The Theory of Gambling and Statistical Logic*. Yale University Press | Fundamentos probabilísticos del análisis del juego | Pendiente |
| Kelly, J. L. (1956). «A New Interpretation of Information Rate». *Bell System Technical Journal* 35(2) | Criterio de Kelly (§10.6) | Pendiente de reverificación de metadatos |
| Ethier, S. N. & Lee, J. (2020). «Snackjack: A Toy Model of Blackjack». *UNLV Gaming Research & Review* 24(1), 49–82. DOI 10.9741/2327-8455.1425 | Modelo reducido y simulación como método de análisis y de enseñanza | Contrastado (OpenAlex) |
| Ebbinghaus, H. (1885). *Über das Gedächtnis* [*Memory*, traducción de 1913] | Curva del olvido; fundamento histórico de la práctica espaciada | Referencia clásica, sin reverificación |
| Cepeda, N. J. et al. (2006). «Distributed Practice in Verbal Recall Tasks: A Review and Quantitative Synthesis». *Psychological Bulletin* 132(3), 354–380. DOI 10.1037/0033-2909.132.3.354 | Práctica distribuida: síntesis cuantitativa (839 evaluaciones, 317 experimentos) | Contrastado (OpenAlex; resumen en Europe PMC) |
| Cepeda, N. J. et al. (2009). «Optimizing Distributed Practice: Theoretical Analysis and Practical Implications». *Experimental Psychology* 56(4), 236–246. DOI 10.1027/1618-3169.56.4.236 | Intervalo óptimo en función del plazo de retención | Contrastado (OpenAlex) |
| Roediger, H. L. & Karpicke, J. D. (2006); Karpicke, J. D. & Roediger, H. L. (2008). «Retrieval Practice Promotes Long-Term Retention». *Science* | Efecto de la recuperación sobre la retención a largo plazo | Contraste bibliográfico parcial (título y revista; DOI no reverificado) |
| Roediger, H. L. & Butler, A. C. (2011). «The Critical Role of Retrieval Practice in Long-Term Retention». *Trends in Cognitive Sciences* 15(1), 20–27. DOI 10.1016/j.tics.2010.09.003 | Revisión: recuperación y retroalimentación | Contrastado (OpenAlex) |
| Dunlosky, J. et al. (2013). «Improving Students' Learning With Effective Learning Techniques». *Psychological Science in the Public Interest* 14(1), 4–58. DOI 10.1177/1529100612453266 | Utilidad alta de la práctica de recuperación y de la práctica distribuida; utilidad moderada del intercalado | Contrastado (OpenAlex) |
| Soderstrom, N. C., Kerr, T. K. & Bjork, R. A. (2015). «The Critical Importance of Retrieval — and Spacing — for Learning». *Psychological Science* 27(2), 223–230. DOI 10.1177/0956797615617778 | Distinción entre rendimiento durante la práctica y aprendizaje retenido | Contrastado (OpenAlex) |
| Ericsson, K. A. et al. (1993). *Psychological Review*; Macnamara, B. N. et al. (2014). *Psychological Science*; Macnamara, B. N. & Maitra, M. (2019). *Royal Society Open Science* 6(8), 190327 | Práctica deliberada: magnitud estimada y debate metodológico | Contrastado parcialmente (2019, OpenAlex; 2014 citado en §6) |
| Latimier, A. et al. (2021). Metaanálisis de práctica espaciada y de recuperación. DOI 10.1007/s10648-020-09572-8 | Tamaño del efecto *g* = 0,74 (§6) | Citado en §6 |
| Sailer, M. & Homner, L. (2020). «The Effects of Gamification on Learning and Performance: A Meta-Analysis». *Educational Psychology Review*. DOI 10.1007/s10648-019-09498-w | Gamificación: efecto positivo de magnitud modesta | Citado en §6 |

Como criterio editorial, ninguna afirmación debe incorporarse a una lección sin su correspondencia en §9 —fuente primaria, derivación o declaración explícita de hipótesis— y, cuando es cuantitativa, sin su derivación en §10 o su simulación reproducida.
