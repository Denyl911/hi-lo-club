import { Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CardView } from '../../src/components/Card';
import { Button } from '../../src/components/ui/Button';
import { Felt } from '../../src/components/ui';
import { useProgress } from '../../src/store';
import { isSkillDone, streakDays, todayKey } from '../../src/progress';
import { colors, fonts } from '../../src/theme';

type StepState = 'done' | 'current' | 'locked';

export default function TodayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const daily = useProgress((s) => s.daily);
  const goalXp = useProgress((s) => s.goalXp);
  const mastery = useProgress((s) => s.mastery);

  const streak = streakDays(daily, goalXp);
  const todayXp = daily[todayKey()] ?? 0;
  const secuencia: Array<{ label: string; skill: 'valores' | 'pares' | 'mazo' }> = [
    { label: 'Valores', skill: 'valores' },
    { label: 'Pares', skill: 'pares' },
    { label: 'Cuenta', skill: 'mazo' },
  ];
  let unlocked = true;
  const STEPS = secuencia.map((step) => {
    const done = isSkillDone(mastery[step.skill]);
    const state: StepState = !unlocked ? 'locked' : done ? 'done' : 'current';
    if (!done) unlocked = false;
    return { ...step, state };
  });

  const completedLessons = useProgress((s) => s.completedLessons);
  const firstStep = completedLessons.length === 0;
  const play = () =>
    firstStep
      ? router.push({ pathname: '/lesson', params: { id: 'u0-l1-que-es-contar' } })
      : router.push({ pathname: '/drill', params: { type: 'cancel-pair' } });

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.meta}>
          Racha: {streak} {streak === 1 ? 'día' : 'días'}
        </Text>
        <Text style={styles.meta}>
          {todayXp}/{goalXp} XP
        </Text>
      </View>

      <Felt style={styles.hero}>
        <View style={styles.cards}>
          <CardView rank="K" suit="spades" size={144} rotate={-8} />
          <View style={styles.overlap}>
            <CardView rank="5" suit="hearts" size={144} rotate={7} />
          </View>
        </View>
        <Text style={styles.title}>{firstStep ? 'Qué es contar cartas' : 'Pares que se cancelan'}</Text>
      </Felt>

      <Button label="Jugar" onPress={play} />

      <View style={styles.steps}>
        {STEPS.map((step, i) => (
          <Pressable
            key={step.label}
            accessibilityRole="button"
            accessibilityLabel={`Ver camino: ${step.label}`}
            onPress={() => router.push('/camino')}
            style={styles.step}
          >
            <View
              style={[
                styles.circle,
                step.state === 'done' && styles.circleDone,
                step.state === 'current' && styles.circleCurrent,
                step.state === 'locked' && styles.circleLocked,
              ]}
            >
              {step.state === 'done' ? (
                <Feather name="check" size={24} color={colors.bg} />
              ) : (
                <Text style={[styles.num, step.state === 'locked' && styles.numLocked]}>{i + 1}</Text>
              )}
            </View>
            <Text style={styles.stepLabel}>{step.label}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 24, gap: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  meta: {
    color: colors.textSecondary,
    fontFamily: fonts.semibold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  hero: { minHeight: 320 },
  cards: { flexDirection: 'row', alignItems: 'center' },
  overlap: { marginLeft: -20, zIndex: 1 },
  title: {
    color: colors.cardFace,
    fontFamily: fonts.semibold,
    fontSize: 32,
    textAlign: 'center',
    lineHeight: 40,
    marginTop: 16,
  },
  steps: { flexDirection: 'row', justifyContent: 'space-around' },
  step: { alignItems: 'center', gap: 8, minWidth: 72, minHeight: 44 },
  circle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleDone: { backgroundColor: colors.positive },
  circleCurrent: { backgroundColor: colors.accent },
  circleLocked: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  num: { color: colors.bg, fontFamily: fonts.semibold, fontSize: 20, fontVariant: ['tabular-nums'] },
  numLocked: { color: colors.textMuted },
  stepLabel: { color: colors.textSecondary, fontFamily: fonts.body, fontSize: 14 },
});
