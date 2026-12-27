import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Modal, Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  allowedActions,
  basicStrategy,
  createDefaultRules,
  evaluateHand,
  generateExercises,
  getCountingSystem,
  isPair,
  type Action,
  type CancelPairExercise,
  type Card,
  type CountRoundExercise,
  type CountSequenceExercise,
  type CountShoeExercise,
  type ExerciseType,
  type StrategyBlock,
  type StrategyExercise,
  type ValueRapidExercise,
} from '@bcg/engine';
import { lessonsById } from '@bcg/content';
import { useProgress } from '../src/store';
import { CONTENT_SKILLS, dueSrsKeys, type Skill } from '../src/progress';
import { CardBack, CardView } from '../src/components/Card';
import { Button } from '../src/components/ui/Button';
import { ChoiceButton, DrillHeader, Felt } from '../src/components/ui';
import { StrategyTable } from '../src/components/StrategyTable';
import { cellForHand } from '../src/strategyTable';
import { colors, fonts, fmtSeconds, fmtSigned } from '../src/theme';

const HILO = getCountingSystem('hilo');
const valueOf = (card: Card) => HILO.values[card.rank];

const ACTION_LABELS: Record<Action, string> = {
  hit: 'Pedir',
  stand: 'Plantarse',
  double: 'Doblar',
  split: 'Dividir',
  surrender: 'Rendirse',
};

const TYPES: ExerciseType[] = ['value-rapid', 'cancel-pair', 'count-sequence', 'count-shoe', 'count-round', 'strategy'];

function explainCards(cards: Card[]): string {
  const zeros = cards.filter((c) => valueOf(c) === 0);
  const nonZeros = cards.filter((c) => valueOf(c) !== 0);
  if (zeros.length === 1 && nonZeros.length === 1 && cards.length === 2) {
    const other = nonZeros[0]!;
    return `El ${zeros[0]!.rank} vale 0. Solo ${valueOf(other) < 0 ? 'resta' : 'suma'} ${other.rank}.`;
  }
  return `${cards.map((c) => `${c.rank} vale ${fmtSigned(valueOf(c))}`).join('. ')}.`;
}

function handLabel(hand: readonly Card[]): string {
  const ev = evaluateHand(hand);
  if (ev.isBlackjack) return 'Blackjack';
  if (isPair(hand)) return `Par de ${hand[0]!.rank}`;
  return ev.isSoft ? `${ev.total} suave` : `${ev.total}`;
}

function srsKey(hand: readonly Card[], dealer: Card): string {
  return `${hand.map((c) => c.rank).sort().join('+')}|${dealer.rank}`;
}

function exerciseFromSrsKey(key: string): StrategyExercise {
  const [ranksPart, dealerRank] = key.split('|') as [string, string];
  const suits: Card['suit'][] = ['spades', 'hearts', 'clubs', 'diamonds'];
  const hand = ranksPart!.split('+').map((rank, i) => ({
    rank: rank as Card['rank'],
    suit: suits[i % suits.length]!,
  })) as [Card, Card];
  const dealerUp: Card = { rank: dealerRank as Card['rank'], suit: 'spades' };
  const rules = createDefaultRules(6);
  const allowed = allowedActions(hand, dealerUp, rules);
  return {
    id: `srs-${key}`,
    type: 'strategy',
    difficulty: 1,
    hand,
    dealerUp,
    rules,
    allowed,
    answer: basicStrategy({ hand, dealerUp, rules, allowed }),
  };
}

/** Píldora con el valor, anclada al borde inferior de su carta. */
function CardBadge({ card }: { card: Card }) {
  const value = valueOf(card);
  return (
    <View style={styles.cardBadgeWrap} pointerEvents="none" accessibilityLiveRegion="polite">
      <View style={styles.cardBadge}>
        <Text style={[styles.cardBadgeText, value > 0 && styles.valuePos, value < 0 && styles.valueNeg]}>
          {fmtSigned(value)}
        </Text>
      </View>
    </View>
  );
}

function CorrectPill() {
  return (
    <View style={styles.correctPill} pointerEvents="none" accessibilityLiveRegion="polite">
      <Feather name="check" size={14} color={colors.accentInk} />
      <Text style={styles.correctPillText}>Correcto</Text>
    </View>
  );
}

function CardsRow({
  cards,
  size = 150,
  tilt = true,
  onCardPress,
  hintCard,
}: {
  cards: Card[];
  size?: number;
  tilt?: boolean;
  onCardPress?: (card: Card) => void;
  hintCard?: Card | null;
}) {
  return (
    <View style={styles.cardsRow}>
      {cards.map((card, i) => {
        const view = (
          <CardView
            rank={card.rank}
            suit={card.suit}
            size={size}
            rotate={tilt ? (i === 0 ? -3 : 3) : 0}
          />
        );
        return (
          <View key={i} style={[i > 0 ? styles.overlap : undefined, styles.cardCell]}>
            {onCardPress ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Valor de la carta ${card.rank}`}
                onPress={() => onCardPress(card)}
              >
                {view}
              </Pressable>
            ) : (
              view
            )}
            {hintCard === card && <CardBadge card={card} />}
          </View>
        );
      })}
    </View>
  );
}

function Stepper({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <View style={styles.stepper}>
      <View style={styles.stepperBtn}>
        <ChoiceButton label="−" onPress={() => onChange(value - 1)} />
      </View>
      <Text style={styles.stepperValue}>{fmtSigned(value)}</Text>
      <View style={styles.stepperBtn}>
        <ChoiceButton label="+" onPress={() => onChange(value + 1)} />
      </View>
    </View>
  );
}

function ErrorBanner({ title, body, ok = false }: { title: string; body: string; ok?: boolean }) {
  return (
    <View style={styles.banner}>
      <Feather
        name={ok ? 'check' : 'x'}
        size={18}
        color={ok ? colors.positive : colors.negativeSoft}
        style={styles.bannerIcon}
      />
      <View style={styles.bannerText}>
        <Text style={styles.bannerTitle}>{title}</Text>
        <Text style={styles.bannerBody}>{body}</Text>
      </View>
    </View>
  );
}

interface ResultProps {
  correct: number;
  total: number;
  timesMs: number[];
  subtitle?: string;
  panelTitle: string;
  panelBody: ReactNode;
  onDone: (correct: number, total: number, timesMs: number[]) => void;
}

function ResultView({ correct, total, timesMs, subtitle, panelTitle, panelBody }: Omit<ResultProps, 'onDone'>) {
  const router = useRouter();
  const { lesson } = useLocalSearchParams<{ lesson?: string }>();
  const lessonExercises = lesson ? (lessonsById.get(lesson)?.exercises.length ?? 0) : 0;
  const avg = timesMs.length ? timesMs.reduce((a, b) => a + b, 0) / timesMs.length / 1000 : 0;
  // Desde una lección de un ejercicio, continuar cierra en el Camino; con
  // varios, back() devuelve a su lista; sin lección, a la pantalla anterior.
  const continuar = () =>
    lessonExercises === 1
      ? router.replace('/camino')
      : router.canGoBack()
        ? router.back()
        : router.replace('/(tabs)/practice');
  return (
    <View style={styles.screen}>
      <Text style={styles.score}>
        {correct}/{total}
      </Text>
      <Text style={styles.scoreSub}>{subtitle ?? `${fmtSeconds(avg)} por respuesta`}</Text>
      <Felt style={styles.resultPanel}>
        <Text style={styles.resultPanelTitle}>{panelTitle}</Text>
        {panelBody}
      </Felt>
      <Button label="Continuar" onPress={continuar} />
    </View>
  );
}

function useTimer(startedAt: React.RefObject<number>) {
  const elapsed = () => Date.now() - (startedAt.current ?? Date.now());
  const reset = () => {
    startedAt.current = Date.now();
  };
  return { elapsed, reset };
}

/**
 * Recordatorio de la ayuda de valor: parpadea lento cuando el usuario
 * tarda demasiado en la pregunta actual (`resetKey` cambia por pregunta).
 * shortcut: umbral único de 8 s; calibrar por drill con datos reales.
 */
function useStuckHint(active: boolean, resetKey: string, thresholdMs = 8000): boolean {
  const [stuckKey, setStuckKey] = useState<string | null>(null);
  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => setStuckKey(resetKey), thresholdMs);
    return () => clearTimeout(timer);
  }, [active, resetKey, thresholdMs]);
  return stuckKey === resetKey;
}

/** Rótulo de ayuda con fade lento (recordatorio sin parpadeo seco). */
function SlowHintText({ visible, text }: { visible: boolean; text: string }) {
  const [opacity] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!visible) {
      opacity.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.85, duration: 1100, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.15, duration: 1100, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [visible, opacity]);
  return <Animated.Text style={[styles.tapHint, { opacity }]}>{text}</Animated.Text>;
}

/** Valor relámpago y cancela el par: misma pantalla, 1 o 2 cartas. */
type LessonProps = {
  skillOverride?: Skill;
  lessonIdFor?: (correct: number, total: number, avgMs: number) => string | undefined;
  exerciseKey?: string;
};

function PairDrill({ seed, pair, skillOverride, lessonIdFor, exerciseKey }: { seed: number; pair: boolean } & LessonProps) {
  const router = useRouter();
  const recordItem = useProgress((s) => s.recordItem);
  const finishDrill = useProgress((s) => s.finishDrill);
  const finishedRef = useRef(false);
  const skill: Skill = skillOverride ?? (pair ? 'pares' : 'valores');
  const [startedAt] = useState(() => ({ current: Date.now() }));
  const { elapsed, reset } = useTimer(startedAt);
  const [exercises] = useState(() =>
    generateExercises(pair ? 'cancel-pair' : 'value-rapid', { seed, decks: 6 }, 10),
  );
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [times, setTimes] = useState<number[]>([]);
  const [wrong, setWrong] = useState(false);
  const [done, setDone] = useState(false);
  const [hint, setHint] = useState<Card | null>(null);
  const [flash, setFlash] = useState(false);
  const slowHint = useStuckHint(!wrong && !flash, `pair-${index}`);

  useEffect(() => {
    if (!done || finishedRef.current) return;
    finishedRef.current = true;
    const avgMs = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
    finishDrill(pair ? 'cancel-pair' : 'value-rapid', { correct, total: exercises.length, avgMs }, correct === exercises.length, lessonIdFor?.(correct, exercises.length, avgMs), exerciseKey);
  }, [done, correct, exercises.length, exerciseKey, finishDrill, lessonIdFor, pair, times]);

  const ex = exercises[index] as CancelPairExercise | ValueRapidExercise;
  const cards: Card[] = pair ? (ex as CancelPairExercise).cards : [(ex as ValueRapidExercise).card];

  const advance = () => {
    reset();
    setWrong(false);
    setHint(null);
    if (index + 1 >= exercises.length) setDone(true);
    else setIndex(index + 1);
  };

  const answer = (value: number) => {
    if (flash) return;
    const ms = elapsed();
    setTimes((t) => [...t, ms]);
    recordItem(skill, value === ex.answer, ms);
    if (value === ex.answer) {
      setCorrect((c) => c + 1);
      setFlash(true);
      setTimeout(() => {
        setFlash(false);
        advance();
      }, 650);
    } else {
      setWrong(true);
    }
  };

  if (done) {
    return (
      <ResultView
        correct={correct}
        total={exercises.length}
        timesMs={times}
        panelTitle={correct === exercises.length ? 'Sin fallos' : 'Con fallos'}
        panelBody={
          <>
            <CardsRow cards={cards} size={120} />
            <Text style={styles.resultAnswer}>{fmtSigned(ex.answer)}</Text>
          </>
        }
      />
    );
  }

  return (
    <View style={styles.screen}>
      <DrillHeader done={index + 1} total={exercises.length} onClose={() => router.back()} />
      <Felt>
        {wrong ? (
          <>
            <CardsRow cards={cards} size={150} tilt={false} />
            <View style={styles.valuesRow}>
              {cards.map((card, i) => {
                const v = valueOf(card);
                return (
                  <Text
                    key={i}
                    style={[styles.cardValue, v > 0 && styles.valuePos, v < 0 && styles.valueNeg]}
                  >
                    {fmtSigned(v)}
                  </Text>
                );
              })}
            </View>
            <Text style={styles.explainAnswer}>= {fmtSigned(ex.answer)}</Text>
          </>
        ) : (
          <>
            <Text style={styles.question}>{pair ? '¿Cuánto suman?' : '¿Cuánto vale?'}</Text>
            <CardsRow cards={cards} size={160} onCardPress={(card) => setHint((prev) => (prev === card ? null : card))} hintCard={hint} />
            {exerciseKey ? (
              <Text style={[styles.tapHint, hint ? styles.tapHintHidden : undefined]}>Toca una carta para ver su valor</Text>
            ) : (
              <SlowHintText visible={!hint && slowHint} text="Toca una carta para ver su valor" />
            )}
        {flash && <CorrectPill />}
          </>
        )}
      </Felt>
      {wrong ? (
        <>
          <ErrorBanner title={`Era ${fmtSigned(ex.answer)}`} body={explainCards(cards)} />
          <Button label="Seguir" onPress={advance} />
        </>
      ) : (
        <View style={styles.optionsRow}>
          {ex.options.map((option) => (
            <ChoiceButton key={option} label={fmtSigned(option)} correct={flash && option === ex.answer} onPress={() => answer(option)} />
          ))}
        </View>
      )}
    </View>
  );
}

function GuideSheet({ ex, visible, onClose }: { ex: StrategyExercise; visible: boolean; onClose: () => void }) {
  const highlight = useMemo(() => cellForHand(ex.hand, ex.dealerUp), [ex]);
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Cerrar guía" onPress={onClose} style={styles.sheetBackdrop}>
        <Pressable onPress={() => undefined} style={[styles.sheetPanel, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.sheetHead}>
            <Text style={styles.sheetTitle}>Guía de estrategia</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={onClose} style={styles.sheetClose}>
              <Feather name="x" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            <StrategyTable key={`${ex.id}-${visible}`} compact highlight={highlight} />
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function StrategyDrill({ seed, srsMode = false, block, skillOverride, lessonIdFor, exerciseKey }: { seed: number; srsMode?: boolean; block?: StrategyBlock } & LessonProps) {
  const router = useRouter();
  const recordItem = useProgress((s) => s.recordItem);
  const recordSrsReview = useProgress((s) => s.recordSrsReview);
  const finishDrill = useProgress((s) => s.finishDrill);
  const srsCards = useProgress((s) => s.srsCards);
  const finishedRef = useRef(false);
  const [startedAt] = useState(() => ({ current: Date.now() }));
  const { elapsed, reset } = useTimer(startedAt);
  const [exercises, setExercises] = useState<StrategyExercise[]>(() => {
    if (srsMode) return dueSrsKeys(srsCards).slice(0, 10).map(exerciseFromSrsKey);
    return generateExercises('strategy', { seed, decks: 6, ...(block ? { block } : {}) }, 10) as StrategyExercise[];
  });
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [times, setTimes] = useState<number[]>([]);
  const [wrong, setWrong] = useState(false);
  const [done, setDone] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [assisted, setAssisted] = useState(false);
  const [flash, setFlash] = useState(false);
  useEffect(() => {
    if (!done || finishedRef.current) return;
    finishedRef.current = true;
    const avgMs = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
    finishDrill('strategy', { correct, total: exercises.length, avgMs }, correct === exercises.length, lessonIdFor?.(correct, exercises.length, avgMs), exerciseKey);
  }, [done, correct, exercises.length, exerciseKey, finishDrill, lessonIdFor, times]);

  if (exercises.length === 0) {
    return (
      <View style={styles.screen}>
        <DrillHeader done={0} total={0} onClose={() => router.back()} />
        <Felt>
          <Text style={styles.question}>Sin repasos pendientes</Text>
          <Text style={styles.resultLine}>Si fallas o tardas en responder, la jugada volverá aquí para repasar.</Text>
        </Felt>
        <Button
          label="Serie de estrategia"
          onPress={() => setExercises(generateExercises('strategy', { seed, decks: 6, ...(block ? { block } : {}) }, 10) as StrategyExercise[])}
        />
      </View>
    );
  }

  const ex = exercises[index] as StrategyExercise;
  const label = handLabel(ex.hand);

  const advance = () => {
    reset();
    setWrong(false);
    setAssisted(false);
    setShowGuide(false);
    if (index + 1 >= exercises.length) setDone(true);
    else setIndex(index + 1);
  };

  const answer = (action: Action) => {
    if (flash) return;
    const ms = elapsed();
    setTimes((t) => [...t, ms]);
    recordItem(skillOverride ?? 'estrategia', action === ex.answer, ms);
    // Con guía la jugada cuenta para la maestría, pero el SRS la registra como fallo.
    recordSrsReview(srsKey(ex.hand, ex.dealerUp), !assisted && action === ex.answer, ms);
    if (action === ex.answer) {
      setCorrect((c) => c + 1);
      if (assisted) setWrong(true);
      else {
        setFlash(true);
        setTimeout(() => {
          setFlash(false);
          advance();
        }, 650);
      }
    } else {
      setWrong(true);
    }
  };

  if (done) {
    return (
      <ResultView
        correct={correct}
        total={exercises.length}
        timesMs={times}
        panelTitle={`Última jugada: era ${ACTION_LABELS[ex.answer].toLowerCase()}`}
        panelBody={<CardsRow cards={ex.hand} size={120} />}
      />
    );
  }

  const rows: Action[][] = [
    ['hit', 'stand'],
    ['double', 'split'],
  ];

  return (
    <View style={styles.screen}>
      <DrillHeader done={index + 1} total={exercises.length} onClose={() => router.back()} />
      <Felt>
        <Text style={styles.handCaption}>Crupier</Text>
        <View style={styles.dealerRow}>
          <CardView rank={ex.dealerUp.rank} suit={ex.dealerUp.suit} size={98} />
          <View style={styles.overlapSmall}>
            <CardBack width={98} />
          </View>
        </View>
        <CardsRow cards={ex.hand} size={124} />
        <Text style={styles.handCaption}>{label}</Text>
        {flash && <CorrectPill />}
      </Felt>
      {wrong ? (
        <>
          <ErrorBanner
            title={assisted ? `Con guía · Era ${ACTION_LABELS[ex.answer]}` : `Era ${ACTION_LABELS[ex.answer]}`}
            body={`${label} contra ${ex.dealerUp.rank}: ${ACTION_LABELS[ex.answer].toLowerCase()}.`}
          />
          <Button label="Ver en la tabla" variant="secondary" onPress={() => setShowGuide(true)} />
          <Button label="Seguir" onPress={advance} />
        </>
      ) : (
        <View style={styles.actionButtons}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ver guía de estrategia"
            onPress={() => {
              setAssisted(true);
              setShowGuide(true);
            }}
            style={styles.guideLink}
          >
            <Feather name="book-open" size={15} color={colors.textSecondary} />
            <Text style={styles.guideLinkText}>Ver guía</Text>
          </Pressable>
          {rows.map((row) => (
            <View key={row.join()} style={styles.optionsRow}>
              {row.map((action) => (
                <ChoiceButton
                  key={action}
                  label={ACTION_LABELS[action]}
                  correct={flash && action === ex.answer}
                  disabled={!ex.allowed.includes(action)}
                  onPress={() => answer(action)}
                />
              ))}
            </View>
          ))}
          <ChoiceButton
            label="Rendirse"
            correct={flash && ex.answer === 'surrender'}
            disabled={!ex.allowed.includes('surrender')}
            onPress={() => answer('surrender')}
            flex={0}
          />
        </View>
      )}
      <GuideSheet ex={ex} visible={showGuide} onClose={() => setShowGuide(false)} />
    </View>
  );
}

/** Cuenta corrida: una secuencia visible y la cuenta final con el selector. */
function SequenceDrill({ seed, len = 5, skillOverride, lessonIdFor, exerciseKey }: { seed: number; len?: number } & LessonProps) {
  const router = useRouter();
  const recordItem = useProgress((s) => s.recordItem);
  const finishDrill = useProgress((s) => s.finishDrill);
  const finishedRef = useRef(false);
  const [startedAt] = useState(() => ({ current: Date.now() }));
  const { elapsed, reset } = useTimer(startedAt);
  const [exercises] = useState(() =>
    generateExercises('count-sequence', { seed, decks: 6, sequenceLength: len }, 5),
  );
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [times, setTimes] = useState<number[]>([]);
  const [guess, setGuess] = useState(0);
  const [wrong, setWrong] = useState(false);
  const [done, setDone] = useState(false);
  const [hint, setHint] = useState<Card | null>(null);
  const [flash, setFlash] = useState(false);
  const slowHint = useStuckHint(!wrong && !flash, `seq-${index}`);

  useEffect(() => {
    if (!done || finishedRef.current) return;
    finishedRef.current = true;
    const avgMs = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
    finishDrill('count-sequence', { correct, total: exercises.length, avgMs }, correct === exercises.length, lessonIdFor?.(correct, exercises.length, avgMs), exerciseKey);
  }, [done, correct, exercises.length, exerciseKey, finishDrill, lessonIdFor, times]);

  const ex = exercises[index] as CountSequenceExercise;

  const advance = () => {
    reset();
    setGuess(0);
    setWrong(false);
    setHint(null);
    if (index + 1 >= exercises.length) setDone(true);
    else setIndex(index + 1);
  };

  if (done) {
    return (
      <ResultView
        correct={correct}
        total={exercises.length}
        timesMs={times}
        panelTitle={correct === exercises.length ? 'Sin fallos' : 'Con fallos'}
        panelBody={<Text style={styles.resultLine}>Última cuenta: {fmtSigned(ex.answer)}</Text>}
      />
    );
  }

  const cardSize = ex.cards.length <= 5 ? 92 : 70;
  return (
    <View style={styles.screen}>
      <DrillHeader done={index + 1} total={exercises.length} onClose={() => router.back()} />
      <Felt>
        <Text style={styles.question}>Suma sin parar</Text>
        <View style={styles.sequenceRow}>
          {ex.cards.map((card, i) => (
            <View key={i} style={styles.cardCell}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Valor de la carta ${card.rank}`}
                onPress={() => setHint((prev) => (prev === card ? null : card))}
              >
                <CardView rank={card.rank} suit={card.suit} size={cardSize} rotate={i % 2 === 0 ? -2 : 2} />
              </Pressable>
              {hint === card && <CardBadge card={card} />}
            </View>
          ))}
        </View>
        <SlowHintText visible={!hint && slowHint} text="Toca una carta para ver su valor" />
        {flash && <CorrectPill />}
      </Felt>
      {wrong ? (
        <>
          <ErrorBanner
            title={`Era ${fmtSigned(ex.answer)}`}
            body={explainCards(ex.cards)}
          />
          <Button label="Seguir" onPress={advance} />
        </>
      ) : (
        <>
          <Stepper value={guess} onChange={setGuess} />
          <Button
            label="Comprobar"
            onPress={() => {
              if (flash) return;
              const ms = elapsed();
              setTimes((t) => [...t, ms]);
              const ok = guess === ex.answer;
              recordItem(skillOverride ?? 'corrida', ok, ms);
              if (ok) {
                setCorrect((c) => c + 1);
                setFlash(true);
                setTimeout(() => {
                  setFlash(false);
                  advance();
                }, 650);
              } else {
                setWrong(true);
              }
            }}
          />
        </>
      )}
    </View>
  );
}

function ShoeDrill({ seed, skillOverride, lessonIdFor, exerciseKey }: { seed: number } & LessonProps) {
  const router = useRouter();
  const recordItem = useProgress((s) => s.recordItem);
  const finishDrill = useProgress((s) => s.finishDrill);
  const [ex] = useState(() => generateExercises('count-shoe', { seed, decks: 1 }, 1)[0] as CountShoeExercise);
  const [index, setIndex] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [guess, setGuess] = useState(0);
  const [phase, setPhase] = useState<'play' | 'answer' | 'done'>('play');
  const [hint, setHint] = useState<Card | null>(null);
  const slowHint = useStuckHint(phase === 'play', `shoe-${index}`);

  useEffect(() => {
    if (phase !== 'play') return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  const total = ex.cards.length;
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  if (phase === 'done') {
    const ok = guess === ex.answer;
    return (
      <ResultView
        correct={ok ? 1 : 0}
        total={1}
        timesMs={[seconds * 1000]}
        subtitle={`${seconds} s con el mazo`}
        panelTitle={ok ? 'Cuenta exacta' : `La cuenta era ${fmtSigned(ex.answer)}`}
        panelBody={
          <Text style={styles.resultLine}>
            La carta oculta era {ex.hiddenCard.rank} ({fmtSigned(valueOf(ex.hiddenCard))})
          </Text>
        }
      />
    );
  }

  if (phase === 'answer') {
    return (
      <View style={styles.screen}>
        <DrillHeader done={total} total={total} onClose={() => router.back()} />
        <Felt>
          <CardBack width={150} />
          <Text style={styles.question}>¿Cuánto llevas?</Text>
        </Felt>
        <Stepper value={guess} onChange={setGuess} />
        <Button
          label="Comprobar"
          onPress={() => {
            const ok = guess === ex.answer;
            recordItem(skillOverride ?? 'mazo', ok, seconds * 1000);
            finishDrill('count-shoe', { correct: ok ? 1 : 0, total: 1, avgMs: seconds * 1000, seconds }, ok, lessonIdFor?.(ok ? 1 : 0, 1, seconds * 1000), exerciseKey);
            setPhase('done');
          }}
        />
      </View>
    );
  }

  const card = ex.cards[index]!;
  return (
    <View style={styles.screen}>
      <DrillHeader done={index + 1} total={total} onClose={() => router.back()} />
      <Text style={styles.clock}>{clock}</Text>
      <Felt>
        <CardBack width={96} />
        <View style={{ marginTop: 16 }}>
          <View style={styles.cardCell}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Valor de la carta ${card.rank}`}
              onPress={() => setHint((prev) => (prev === card ? null : card))}
            >
              <CardView rank={card.rank} suit={card.suit} size={175} rotate={index % 2 === 0 ? 2 : -2} />
            </Pressable>
            {hint === card && <CardBadge card={card} />}
          </View>
        </View>
        <SlowHintText visible={!hint && slowHint} text="Toca la carta para ver su valor" />
      </Felt>
      <Button
        label="Siguiente"
        onPress={() => {
          setHint(null);
          if (index + 1 >= total) setPhase('answer');
          else setIndex(index + 1);
        }}
      />
    </View>
  );
}

function RoundDrill({ seed, skillOverride, lessonIdFor, exerciseKey }: { seed: number } & LessonProps) {
  const router = useRouter();
  const recordItem = useProgress((s) => s.recordItem);
  const finishDrill = useProgress((s) => s.finishDrill);
  const finishedRef = useRef(false);
  const [startedAt] = useState(() => ({ current: Date.now() }));
  const { elapsed, reset } = useTimer(startedAt);
  const [exercises] = useState(() => generateExercises('count-round', { seed, decks: 6 }, 5));
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [times, setTimes] = useState<number[]>([]);
  const [guess, setGuess] = useState(0);
  const [phase, setPhase] = useState<'observe' | 'answer' | 'reveal' | 'done'>('observe');
  const [hint, setHint] = useState<Card | null>(null);
  const slowHint = useStuckHint(phase === 'observe' || phase === 'answer', `round-${index}-${phase}`);

  useEffect(() => {
    if (phase !== 'done' || finishedRef.current) return;
    finishedRef.current = true;
    const avgMs = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
    finishDrill('count-round', { correct, total: exercises.length, avgMs }, correct === exercises.length, lessonIdFor?.(correct, exercises.length, avgMs), exerciseKey);
  }, [phase, correct, exercises.length, exerciseKey, finishDrill, lessonIdFor, times]);

  const ex = exercises[index] as CountRoundExercise;
  const wasRight = guess === ex.answerAfterUp;

  const advance = () => {
    reset();
    setGuess(0);
    setHint(null);
    if (index + 1 >= exercises.length) setPhase('done');
    else {
      setIndex(index + 1);
      setPhase('observe');
    }
  };

  if (phase === 'done') {
    return (
      <ResultView
        correct={correct}
        total={exercises.length}
        timesMs={times}
        panelTitle={correct === exercises.length ? 'Sin fallos' : 'Con fallos'}
        panelBody={
          <Text style={styles.resultLine}>
            Última cuenta: {fmtSigned(ex.answer)} (con la carta oculta)
          </Text>
        }
      />
    );
  }

  const dealer =
    phase === 'reveal' ? (
      <View style={styles.dealerRow}>
        <CardView rank={ex.dealerUp.rank} suit={ex.dealerUp.suit} size={96} />
        <View style={styles.overlapSmall}>
          <CardView rank={ex.dealerHole.rank} suit={ex.dealerHole.suit} size={96} />
        </View>
      </View>
    ) : (
      <View style={styles.dealerRow}>
        <View style={styles.cardCell}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Valor de la carta ${ex.dealerUp.rank}`}
            onPress={() => setHint((prev) => (prev === ex.dealerUp ? null : ex.dealerUp))}
          >
            <CardView rank={ex.dealerUp.rank} suit={ex.dealerUp.suit} size={96} />
          </Pressable>
          {hint === ex.dealerUp && <CardBadge card={ex.dealerUp} />}
        </View>
        <View style={styles.overlapSmall}>
          <CardBack width={96} />
        </View>
      </View>
    );

  return (
    <View style={styles.screen}>
      <DrillHeader done={index + 1} total={exercises.length} onClose={() => router.back()} />
      <Felt>
        {dealer}
        <Text style={styles.handCaption}>Crupier</Text>
        {phase === 'observe' && <Text style={styles.question}>Observa y cuenta</Text>}
        {phase === 'answer' && <Text style={styles.question}>¿Cuánto llevas?</Text>}
        {phase === 'reveal' && (
          <>
            <Text style={[styles.cardValue, valueOf(ex.dealerHole) < 0 && styles.valueNeg, valueOf(ex.dealerHole) > 0 && styles.valuePos]}>
              {fmtSigned(valueOf(ex.dealerHole))}
            </Text>
            <Text style={styles.explainAnswer}>= {fmtSigned(ex.answer)}</Text>
          </>
        )}
        <CardsRow
          cards={ex.playerCards}
          size={92}
          tilt={false}
          onCardPress={phase === 'reveal' ? undefined : (card) => setHint((prev) => (prev === card ? null : card))}
          hintCard={phase === 'reveal' ? null : hint}
        />
        <SlowHintText visible={!hint && phase !== 'reveal' && slowHint} text="Toca una carta para ver su valor" />
      </Felt>
      {phase === 'observe' && <Button label="Ya la tengo" onPress={() => setPhase('answer')} />}
      {phase === 'answer' && (
        <>
          <Stepper value={guess} onChange={setGuess} />
          <Button
            label="Comprobar"
            onPress={() => {
              const ms = elapsed();
              setTimes((t) => [...t, ms]);
              recordItem(skillOverride ?? 'ronda', guess === ex.answerAfterUp, ms);
              if (guess === ex.answerAfterUp) setCorrect((c) => c + 1);
              setPhase('reveal');
            }}
          />
        </>
      )}
      {phase === 'reveal' && (
        <>
          <ErrorBanner
            ok={wasRight}
            title={`Era ${fmtSigned(ex.answerAfterUp)}`}
            body={`La carta oculta vale ${fmtSigned(valueOf(ex.dealerHole))}. Total final ${fmtSigned(ex.answer)}.`}
          />
          <Button label="Seguir" onPress={advance} />
        </>
      )}
    </View>
  );
}

const STRATEGY_BLOCKS: StrategyBlock[] = ['hard', 'soft', 'pair', 'surrender'];

export default function DrillScreen() {
  const { type, lesson, len, skill: skillParam, acc, med, srs, block, ex: exParam } = useLocalSearchParams<{
    type?: string;
    lesson?: string;
    len?: string;
    skill?: string;
    acc?: string;
    med?: string;
    srs?: string;
    block?: string;
    ex?: string;
  }>();
  const [seed] = useState(() => Math.floor(Math.random() * 1_000_000_000));
  const resolved: ExerciseType = TYPES.includes(type as ExerciseType) ? (type as ExerciseType) : 'cancel-pair';
  const sequenceLength = len ? Math.min(12, Math.max(2, Number(len) || 5)) : 5;
  const skillOverride = skillParam ? CONTENT_SKILLS[skillParam] : undefined;
  const minAcc = acc ? Number(acc) : undefined;
  const maxMedianMs = med ? Number(med) : undefined;
  // La lección solo se completa si la sesión cumple el criterio del ejercicio.
  const lessonIdFor: LessonProps['lessonIdFor'] = lesson
    ? (correct, total, avgMs) => {
        const accOk = minAcc === undefined || total === 0 || correct / total >= minAcc;
        const medOk = maxMedianMs === undefined || avgMs <= maxMedianMs;
        return accOk && medOk ? lesson : undefined;
      }
    : undefined;
  const lessonProps = { skillOverride, lessonIdFor, exerciseKey: lesson && exParam !== undefined ? `${lesson}:${exParam}` : undefined };

  let content: ReactNode;
  switch (resolved) {
    case 'value-rapid':
      content = <PairDrill seed={seed} pair={false} {...lessonProps} />;
      break;
    case 'strategy':
      content = (
        <StrategyDrill
          seed={seed}
          srsMode={srs === '1'}
          block={STRATEGY_BLOCKS.includes(block as StrategyBlock) ? (block as StrategyBlock) : undefined}
          {...lessonProps}
        />
      );
      break;
    case 'count-shoe':
      content = <ShoeDrill seed={seed} {...lessonProps} />;
      break;
    case 'count-round':
      content = <RoundDrill seed={seed} {...lessonProps} />;
      break;
    case 'count-sequence':
      content = <SequenceDrill seed={seed} len={sequenceLength} {...lessonProps} />;
      break;
    default:
      content = <PairDrill seed={seed} pair {...lessonProps} />;
  }
  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeFill}>
      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeFill: { flex: 1, backgroundColor: colors.bg },
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16, paddingBottom: 24, gap: 16 },
  cardsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  overlap: { marginLeft: -20 },
  overlapSmall: { marginLeft: -20 },
  question: {
    color: colors.cardFace,
    fontFamily: fonts.semibold,
    fontSize: 28,
    textAlign: 'center',
    marginVertical: 16,
  },
  optionsRow: { flexDirection: 'row', gap: 8 },
  actionButtons: { gap: 8 },
  valuesRow: { flexDirection: 'row', justifyContent: 'space-around', width: '70%', marginTop: 16 },
  cardValue: { color: colors.cardFace, fontFamily: fonts.semibold, fontSize: 32, fontVariant: ['tabular-nums'] },
  valuePos: { color: colors.positive },
  valueNeg: { color: colors.negativeSoft },
  explainAnswer: {
    color: colors.cardFace,
    fontFamily: fonts.semibold,
    fontSize: 48,
    marginTop: 8,
    fontVariant: ['tabular-nums'],
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  bannerIcon: { marginTop: 2 },
  bannerText: { flex: 1, gap: 4 },
  bannerTitle: { color: colors.text, fontFamily: fonts.semibold, fontSize: 17 },
  bannerBody: { color: colors.textSecondary, fontFamily: fonts.body, fontSize: 15, lineHeight: 21 },
  dealerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  handCaption: {
    color: colors.cardFace,
    fontFamily: fonts.semibold,
    fontSize: 16,
    textAlign: 'center',
    marginVertical: 8,
  },
  clock: {
    color: colors.accent,
    fontFamily: fonts.semibold,
    fontSize: 18,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  sequenceRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, paddingHorizontal: 8 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, minHeight: 64 },
  stepperBtn: { width: 72 },
  stepperValue: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 40,
    minWidth: 104,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  score: {
    color: colors.accent,
    fontFamily: fonts.semibold,
    fontSize: 72,
    textAlign: 'center',
    lineHeight: 84,
    marginTop: 16,
    fontVariant: ['tabular-nums'],
  },
  scoreSub: { color: colors.textSecondary, fontFamily: fonts.body, fontSize: 16, textAlign: 'center' },
  resultPanel: { gap: 16 },
  resultPanelTitle: { color: colors.cardFace, fontFamily: fonts.semibold, fontSize: 18, textAlign: 'center' },
  resultAnswer: {
    color: colors.cardFace,
    fontFamily: fonts.semibold,
    fontSize: 32,
    textAlign: 'center',
    marginTop: 12,
    fontVariant: ['tabular-nums'],
  },
  resultLine: { color: colors.cardFace, fontFamily: fonts.body, fontSize: 17, textAlign: 'center' },
  cardCell: { position: 'relative' },
  cardBadgeWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -16,
    alignItems: 'center',
    zIndex: 5,
  },
  cardBadge: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.feltBorder,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  cardBadgeText: { color: colors.text, fontFamily: fonts.semibold, fontSize: 15, fontVariant: ['tabular-nums'] },
  tapHint: { color: colors.cardFace, fontFamily: fonts.body, fontSize: 14, textAlign: 'center', marginTop: 16, opacity: 0.8 },
  tapHintHidden: { opacity: 0 },
  correctPill: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accent,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    zIndex: 10,
  },
  correctPillText: { color: colors.accentInk, fontFamily: fonts.semibold, fontSize: 14 },
  guideLink: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 10,
  },
  guideLinkText: { color: colors.textSecondary, fontFamily: fonts.body, fontSize: 15 },
  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(3, 6, 20, 0.72)', justifyContent: 'flex-end' },
  sheetPanel: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    paddingBottom: 24,
    maxHeight: '82%',
    gap: 12,
  },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheetTitle: { color: colors.text, fontFamily: fonts.semibold, fontSize: 20 },
  sheetClose: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.raised,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
