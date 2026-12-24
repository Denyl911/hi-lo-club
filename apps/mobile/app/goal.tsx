import { useState } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../src/components/ui/Button';
import { useProgress } from '../src/store';
import { colors } from '../src/theme';

const GOALS = [
  { label: 'Ligera', xp: 10 },
  { label: 'Normal', xp: 20 },
  { label: 'Intensa', xp: 30 },
] as const;

export default function GoalScreen() {
  const router = useRouter();
  const completeOnboarding = useProgress((s) => s.completeOnboarding);
  const storedGoal = useProgress((s) => s.goalXp);
  const [selected, setSelected] = useState(() => {
    const idx = GOALS.findIndex((g) => g.xp === storedGoal);
    return idx >= 0 ? idx : 1;
  });
  const confirm = () => completeOnboarding(GOALS[selected]!.xp);

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Tu meta diaria</Text>
      <View style={styles.options}>
        {GOALS.map((goal, i) => {
          const active = i === selected;
          return (
            <Pressable
              key={goal.label}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setSelected(i)}
              style={[styles.option, active && styles.optionActive]}
            >
              <Text style={styles.optionLabel}>{goal.label}</Text>
              <Text style={styles.optionXp}>{goal.xp} XP</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flex: 1 }} />
      <Button
        label="Empezar"
        onPress={() => {
          confirm();
          router.replace('/(tabs)');
        }}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          confirm();
          router.push({ pathname: '/drill', params: { type: 'strategy' } });
        }}
        style={styles.link}
      >
        <Text style={styles.linkText}>Ya sé contar: hacer prueba</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night, padding: 20, paddingTop: 72, gap: 16 },
  title: { color: colors.cream, fontSize: 34, fontWeight: '800', textAlign: 'center', marginBottom: 16 },
  options: { gap: 14 },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.nightRaised,
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 30,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionActive: { backgroundColor: colors.felt, borderColor: colors.gold },
  optionLabel: { color: colors.cream, fontSize: 22, fontWeight: '800' },
  optionXp: { color: colors.gold, fontSize: 20, fontWeight: '800' },
  link: { alignItems: 'center', paddingVertical: 8 },
  linkText: { color: colors.muted, fontSize: 16 },
});
