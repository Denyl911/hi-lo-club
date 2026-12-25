import { useState } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { lessonsById, type Exercise } from '@bcg/content';
import { Button } from '../src/components/ui/Button';
import { Felt } from '../src/components/ui';
import { TheoryText } from '../src/components/TheoryText';
import { useProgress } from '../src/store';
import { colors, fonts } from '../src/theme';

const BLOCK_BY_SKILL: Record<string, string> = {
  'estrategia.duros': 'hard',
  'estrategia.suaves': 'soft',
  'estrategia.pares': 'pair',
  'estrategia.rendirse': 'surrender',
};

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
  const inTheory = step < theory.length;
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

  return (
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

      {inTheory ? (
        <>
          <Felt style={styles.theoryPanel}>
            <TheoryText text={theory[step]!} />
            <Text style={styles.counter}>
              {step + 1}/{theory.length}
            </Text>
          </Felt>
          <Button
            label={step + 1 >= theory.length ? 'A practicar' : 'Siguiente'}
            onPress={() => setStep(step + 1)}
          />
        </>
      ) : lesson.exercises.length === 0 ? (
        <>
          <Felt style={styles.theoryPanel}>
            <TheoryText text="Ya tienes la idea. El conteo empieza con una sola carta." />
          </Felt>
          <Button
            label="Entendido"
            onPress={() => {
              completeLesson(lesson.id);
              router.back();
            }}
          />
        </>
      ) : (
        <>
          {lesson.unitId === 'u0-antes-de-empezar' && (
            <>
              <Button
                label="Entendido"
                onPress={() => {
                  completeLesson(lesson.id);
                  router.back();
                }}
              />
              <Text style={styles.optional}>La práctica de abajo es opcional: no bloquea el Camino.</Text>
            </>
          )}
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
          <View style={{ flex: 1 }} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night, padding: 20, paddingTop: 56, gap: 14 },
  eyebrow: { color: colors.gold, fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  title: { color: colors.cream, fontFamily: fonts.display, fontSize: 32, lineHeight: 38 },
  done: { color: colors.mint, fontSize: 16, fontWeight: '700' },
  theoryPanel: { alignItems: 'stretch', justifyContent: 'center', gap: 10 },
  counter: { color: colors.muted, fontSize: 13, fontWeight: '700', letterSpacing: 1, textAlign: 'right' },
  optional: { color: colors.muted, fontSize: 15, textAlign: 'center' },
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
