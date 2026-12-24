import { Pressable, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { CardView } from '../../src/components/Card';
import { Button } from '../../src/components/ui/Button';
import { Felt } from '../../src/components/ui';
import { colors } from '../../src/theme';

const STEPS = [
  { label: 'Valores', state: 'done' as const },
  { label: 'Pares', state: 'current' as const },
  { label: 'Cuenta', state: 'locked' as const },
];

export default function TodayScreen() {
  const router = useRouter();
  const play = () => router.push({ pathname: '/drill', params: { type: 'cancel-pair' } });

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.streak}>Racha: 1 día</Text>
        <Text style={styles.xp}>25 / 30 XP</Text>
      </View>

      <Felt>
        <View style={styles.cards}>
          <CardView rank="K" suit="spades" size={150} rotate={-8} />
          <View style={styles.overlap}>
            <CardView rank="5" suit="hearts" size={150} rotate={7} />
          </View>
        </View>
        <Text style={styles.title}>Pares que se cancelan</Text>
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
