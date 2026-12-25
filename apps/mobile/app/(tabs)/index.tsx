import { Pressable, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { CardView } from '../../src/components/Card';
import { Button } from '../../src/components/ui/Button';
import { Felt } from '../../src/components/ui';
import { useProgress } from '../../src/store';
import { isSkillDone, streakDays, todayKey } from '../../src/progress';
import { colors } from '../../src/theme';

type StepState = 'done' | 'current' | 'locked';

export default function TodayScreen() {
  const router = useRouter();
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
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.streak}>
          Racha: {streak} {streak === 1 ? 'día' : 'días'}
        </Text>
        <Text style={styles.xp}>
          {todayXp} / {goalXp} XP
        </Text>
      </View>

      <Felt>
        <View style={styles.cards}>
          <CardView rank="K" suit="spades" size={150} rotate={-8} />
          <View style={styles.overlap}>
            <CardView rank="5" suit="hearts" size={150} rotate={7} />
          </View>
        </View>
        <Text style={styles.title}>{firstStep ? 'Qué es contar cartas' : 'Pares que se cancelan'}</Text>
      </Felt>

      <Button label="Jugar 3 min" onPress={play} />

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
                <Text style={styles.check}>✓</Text>
              ) : (
                <Text style={[styles.num, step.state === 'locked' && styles.numLocked]}>{i + 1}</Text>
              )}
            </View>
            <Text style={styles.stepLabel}>{step.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night, padding: 20, paddingTop: 56, gap: 18 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  streak: { color: colors.orange, fontSize: 20, fontWeight: '800' },
  xp: { color: colors.gold, fontSize: 20, fontWeight: '800' },
  cards: { flexDirection: 'row', alignItems: 'center', marginLeft: -24 },
  overlap: { marginLeft: -28, zIndex: 1 },
  title: { color: colors.cream, fontSize: 36, fontWeight: '800', textAlign: 'center', lineHeight: 42, marginTop: 24 },
  steps: { flexDirection: 'row', justifyContent: 'space-around' },
  step: { alignItems: 'center', gap: 8, minWidth: 72 },
  circle: { width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center' },
  circleDone: { backgroundColor: colors.mint },
  circleCurrent: { backgroundColor: colors.gold },
  circleLocked: { backgroundColor: colors.nightRaised },
  check: { color: colors.night, fontSize: 26, fontWeight: '900' },
  num: { color: colors.night, fontSize: 22, fontWeight: '900' },
  numLocked: { color: colors.muted },
  stepLabel: { color: colors.cream, fontSize: 15 },
});
