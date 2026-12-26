import { useState } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../src/components/ui/Button';
import { useProgress } from '../src/store';
import { colors, fonts } from '../src/theme';

const GOALS = [
  { label: 'Ligera', xp: 10 },
  { label: 'Normal', xp: 20 },
  { label: 'Intensa', xp: 30 },
] as const;

export default function GoalScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const completeOnboarding = useProgress((s) => s.completeOnboarding);
  const storedGoal = useProgress((s) => s.goalXp);
  const [selected, setSelected] = useState(() => {
    const idx = GOALS.findIndex((g) => g.xp === storedGoal);
    return idx >= 0 ? idx : 1;
  });
  const confirm = () => completeOnboarding(GOALS[selected]!.xp);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 24 }]}>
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
        <Text style={styles.linkText}>Ya sé contar: haz la prueba</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20, paddingBottom: 24, gap: 16 },
  title: { color: colors.text, fontFamily: fonts.semibold, fontSize: 28, marginBottom: 8 },
  options: { gap: 12 },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    minHeight: 64,
    borderWidth: 1,
    borderColor: colors.line,
  },
  optionActive: { backgroundColor: colors.raised, borderColor: colors.accent },
  optionLabel: { color: colors.text, fontFamily: fonts.body, fontSize: 17 },
  optionXp: {
    color: colors.textSecondary,
    fontFamily: fonts.semibold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  link: { alignItems: 'center', justifyContent: 'center', minHeight: 44 },
  linkText: { color: colors.textSecondary, fontFamily: fonts.body, fontSize: 15 },
});
