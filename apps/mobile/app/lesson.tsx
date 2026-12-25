import { useState } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { lessonsById, type Exercise } from '@bcg/content';
import { Button } from '../src/components/ui/Button';
import { Felt } from '../src/components/ui';
import { TheoryText } from '../src/components/TheoryText';
import { useProgress } from '../src/store';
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
  const { id } = useLocalSearchParams<{ id?: string }>();
  const lesson = id ? lessonsById.get(id) : undefined;
  const completeLesson = useProgress((s) => s.completeLesson);
  const completed = useProgress((s) => s.completedLessons);
  const [step, setStep] = useState(0);

  if (!lesson) {
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>Lección no encontrada</Text>
        <Button label="Volver" onPress={() => router.back()} />
      </View>
    );
  }

  const theory = lesson.theory;
  const isDone = completed.includes(lesson.id);

  const playExercise = (exercise: Exercise) => {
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
      },
    });
  };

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
    if (first) playExercise(first);
    else router.back();
  };

  return (
    <SafeAreaView edges={['bottom']} style={styles.safeFill}>
    <View style={styles.screen}>
      <Text style={styles.eyebrow}>
        {lesson.unitId === 'u0-antes-de-empezar'
          ? 'Antes de empezar'
          : lesson.unitId === 'u2-estrategia'
            ? 'Estrategia'
            : 'El conteo'}
      </Text>
      <Text style={styles.title}>{lesson.title}</Text>
      {isDone && <Text style={styles.done}>✓ Completada</Text>}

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
                <Button label="Atrás" onPress={() => setStep(step - 1)} />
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
                onPress={() => playExercise(exercise)}
                style={styles.exerciseRow}
              >
                <Text style={styles.exerciseTitle}>{EXERCISE_LABELS[exercise.type]}</Text>
                <Text style={styles.exerciseChevron}>›</Text>
              </Pressable>
            ))}
          </View>
          <Button label="Atrás" onPress={() => setStep(theory.length - 1)} />
        </>
      )}
    </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeFill: { flex: 1, backgroundColor: colors.night },
  screen: { flex: 1, backgroundColor: colors.night, padding: 20, paddingTop: 56, paddingBottom: 28, gap: 14 },
  eyebrow: { color: colors.gold, fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  title: { color: colors.cream, fontFamily: fonts.display, fontSize: 32, lineHeight: 38 },
  done: { color: colors.mint, fontSize: 16, fontWeight: '700' },
  theoryPanel: { alignItems: 'stretch', justifyContent: 'center', gap: 10 },
  counter: { color: colors.muted, fontSize: 13, fontWeight: '700', letterSpacing: 1, textAlign: 'right' },
  navRow: { flexDirection: 'row', gap: 12 },
  navFlex: { flex: 1 },
  list: { gap: 10 },
  exerciseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.nightRaised,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  exerciseTitle: { color: colors.cream, fontSize: 19, fontWeight: '700' },
  exerciseChevron: { color: colors.gold, fontSize: 26, fontWeight: '800' },
});
