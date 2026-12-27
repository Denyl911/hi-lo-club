import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { lessonsById, type Exercise } from '@bcg/content';
import { Button } from '../src/components/ui/Button';
import { Felt } from '../src/components/ui';
import { TheoryText } from '../src/components/TheoryText';
import { useProgress } from '../src/store';
import { CONTENT_SKILLS, isSkillDone } from '../src/progress';
import { colors, fonts } from '../src/theme';

const EXERCISE_LABELS: Record<Exercise['type'], string> = {
  'value-rapid': 'Valor relámpago',
  'cancel-pair': 'Cancela el par',
  'count-sequence': 'Cuenta corrida',
  'count-shoe': 'Cuenta el mazo',
  'count-round': 'Cuenta la ronda',
  strategy: '¿Qué jugada?',
  'convert-tc': 'Convierte a cuenta verdadera',
  bet: '¿Cuánto apuestas?',
  deviation: 'Desviación o no',
  table: 'Mesa',
};

const BLOCK_BY_SKILL: Record<string, string> = {
  'estrategia.duros': 'hard',
  'estrategia.suaves': 'soft',
  'estrategia.pares': 'pair',
  'estrategia.rendirse': 'surrender',
};

export default function LessonScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const lesson = id ? lessonsById.get(id) : undefined;
  const completeLesson = useProgress((s) => s.completeLesson);
  const completed = useProgress((s) => s.completedLessons);
  const completedExercises = useProgress((s) => s.completedExercises);
  const stars = useProgress((s) => s.stars);
  const mastery = useProgress((s) => s.mastery);

  const exerciseDone = (exercise: Exercise, index: number) => {
    if (!lesson) return false;
    if (completedExercises[`${lesson.id}:${index}`]) return true;
    const skill = CONTENT_SKILLS[exercise.skillId];
    return skill ? isSkillDone(mastery[skill]) : false;
  };
  const [step, setStep] = useState(0);
  const loaded = useProgress((s) => s.loaded);
  const skippedRef = useRef(false);

  const theory = lesson?.theory ?? [];
  const isDone = lesson ? completed.includes(lesson.id) : false;
  const allExercisesDone =
    !!lesson &&
    lesson.exercises.length > 0 &&
    lesson.exercises.every((_, i) => completedExercises[`${lesson.id}:${i}`]);
  const skillsDone =
    !!lesson &&
    lesson.exercises.length > 0 &&
    lesson.exercises.every((exercise) => {
      const skill = CONTENT_SKILLS[exercise.skillId];
      return !!skill && isSkillDone(mastery[skill]);
    });
  const effectivelyDone = isDone || allExercisesDone || skillsDone;

  const playExercise = useCallback(
    (exercise: Exercise, index?: number) => {
      if (!lesson) return;
      const block = BLOCK_BY_SKILL[exercise.skillId];
      router.push({
        pathname: '/drill',
        params: {
          type: exercise.type,
          lesson: lesson.id,
          skill: exercise.skillId,
          acc: String(exercise.mastery.accuracy),
          ...(exercise.mastery.medianMs ? { med: String(exercise.mastery.medianMs) } : {}),
          ...(exercise.type === 'count-sequence' ? { len: String(exercise.cards) } : {}),
          ...(exercise.type === 'strategy' && block ? { block } : {}),
        ...(index !== undefined ? { ex: String(index) } : {}),
        },
      });
    },
    [lesson, router],
  );

  // Lección ya completada: se entra directo a la práctica, sin releer la teoría.
  // Con varias prácticas se ajusta el paso durante el render; con una, se navega
  // una sola vez (skippedRef evita re-saltar al volver del drill, donde sí se puede releer).
  const [skipApplied, setSkipApplied] = useState(false);
  if (loaded && effectivelyDone && lesson && lesson.exercises.length > 1 && !skipApplied && step === 0) {
    setSkipApplied(true);
    setStep(theory.length);
  }
  useEffect(() => {
    if (!loaded || !effectivelyDone || !lesson || lesson.exercises.length !== 1 || skippedRef.current) return;
    skippedRef.current = true;
    playExercise(lesson.exercises[0]!, 0);
  }, [loaded, effectivelyDone, lesson, playExercise]);

  if (!lesson) {
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>Lección no encontrada</Text>
        <Button label="Volver" onPress={() => router.back()} />
      </View>
    );
  }

  const isLastCard = step + 1 >= theory.length;
  const advance = () => {
    if (!isLastCard) {
      setStep(step + 1);
      return;
    }
    // La intro (U0) se completa al terminar de leer y salta directa a la práctica.
    if (lesson.unitId === 'u0-antes-de-empezar') completeLesson(lesson.id);
    // Con una sola práctica no hay pantalla intermedia; con varias, se elige en la lista.
    if (lesson.exercises.length > 1) {
      setStep(theory.length);
      return;
    }
    const first = lesson.exercises[0];
    if (first) playExercise(first, 0);
    else router.back();
  };

  return (
    <SafeAreaView edges={['bottom']} style={styles.safeFill}>
    <View style={[styles.screen, { paddingTop: insets.top + 16 }]}>
      <Text style={styles.eyebrow}>
        {lesson.unitId === 'u0-antes-de-empezar'
          ? 'Antes de empezar'
          : lesson.unitId === 'u2-estrategia'
            ? 'Estrategia'
            : 'El conteo'}
      </Text>
      <Text style={styles.title}>{lesson.title}</Text>
      {effectivelyDone && (
        <View style={styles.doneRow}>
          <Feather name="check" size={16} color={colors.positive} />
          <Text style={styles.done}>Completada</Text>
        </View>
      )}

      {step < theory.length ? (
        <>
          <Felt style={styles.theoryPanel}>
            <TheoryText text={theory[step] ?? ''} />
            <Text style={styles.counter}>
              {step + 1}/{theory.length}
            </Text>
          </Felt>
          <View style={styles.navRow}>
            {step > 0 && (
              <View style={styles.navFlex}>
                <Button label="Anterior" variant="secondary" onPress={() => setStep(step - 1)} />
              </View>
            )}
            <View style={styles.navFlex}>
              <Button
                label={isLastCard ? (lesson.exercises.length > 0 ? 'A practicar' : 'Terminar') : 'Siguiente'}
                onPress={advance}
              />
            </View>
          </View>
        </>
      ) : (
        <>
          <View style={styles.list}>
            {lesson.exercises.map((exercise, i) => (
              <Pressable
                key={`${exercise.type}-${i}`}
                accessibilityRole="button"
                onPress={() => playExercise(exercise, i)}
                style={styles.exerciseRow}
              >
                <Text style={styles.exerciseTitle}>{EXERCISE_LABELS[exercise.type]}</Text>
                {exerciseDone(exercise, i) ? (
                  <View style={styles.exerciseDone}>
                    {(stars[`${lesson.id}:${i}`] ?? 0) > 0 && (
                      <Text style={styles.exerciseStars}>{'★'.repeat(stars[`${lesson.id}:${i}`]!)}</Text>
                    )}
                    <Feather name="check" size={18} color={colors.positive} />
                  </View>
                ) : (
                  <Feather name="chevron-right" size={20} color={colors.textMuted} />
                )}
              </Pressable>
            ))}
          </View>
          <Button label="Volver a leer la teoría" variant="secondary" onPress={() => setStep(theory.length - 1)} />
          <Button label="Volver al Camino" onPress={() => router.replace('/camino')} />
        </>
      )}
    </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeFill: { flex: 1, backgroundColor: colors.bg },
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20, paddingBottom: 24, gap: 16 },
  eyebrow: { color: colors.textSecondary, fontFamily: fonts.semibold, fontSize: 13 },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 28, lineHeight: 36 },
  doneRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  done: { color: colors.positive, fontFamily: fonts.semibold, fontSize: 14 },
  theoryPanel: { alignItems: 'stretch', justifyContent: 'center', gap: 8 },
  counter: {
    color: colors.cardFace,
    fontFamily: fonts.body,
    fontSize: 13,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
    opacity: 0.75,
  },
  navRow: { flexDirection: 'row', gap: 12 },
  navFlex: { flex: 1 },
  list: { gap: 8 },
  exerciseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    minHeight: 56,
  },
  exerciseTitle: { color: colors.text, fontFamily: fonts.body, fontSize: 17 },
  exerciseDone: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  exerciseStars: { color: colors.accent, fontSize: 14, letterSpacing: 1 },
});
