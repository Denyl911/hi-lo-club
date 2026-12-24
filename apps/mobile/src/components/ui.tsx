import type { ReactNode } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { colors } from '../theme';

/** Green felt panel with the thin gold-green edge from the redesign. */
export function Felt({ children, style }: { children: ReactNode; style?: object }) {
  return <View style={[styles.felt, style]}>{children}</View>;
}

/** X button + gold progress bar + "3/10" counter used by every drill. */
export function DrillHeader({
  done,
  total,
  onClose,
}: {
  done: number;
  total: number;
  onClose: () => void;
}) {
  const pct = total > 0 ? Math.min(100, (done / total) * 100) : 0;
  return (
    <View style={styles.header}>
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Salir"
        style={styles.close}
      >
        <Text style={styles.closeText}>✕</Text>
      </Pressable>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%` }]} />
      </View>
      <Text style={styles.counter}>
        {done}/{total}
      </Text>
    </View>
  );
}

/** Navy square answer button from the redesign. */
export function ChoiceButton({
  label,
  onPress,
  disabled = false,
  flex = 1,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  flex?: number;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.choice,
        { flex },
        disabled && styles.choiceDisabled,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.choiceText, disabled && styles.choiceTextDisabled]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  felt: {
    flex: 1,
    backgroundColor: colors.felt,
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: colors.feltBorder,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  close: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.nightRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { color: colors.cream, fontSize: 20, fontWeight: '700' },
  track: {
    flex: 1,
    height: 10,
    borderRadius: 999,
    backgroundColor: colors.nightRaised,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 999, backgroundColor: colors.gold },
  counter: { color: colors.cream, fontSize: 16, fontWeight: '600', minWidth: 42, textAlign: 'right' },
  choice: {
    minHeight: 64,
    borderRadius: 18,
    backgroundColor: colors.nightRaised,
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  pressed: { opacity: 0.8, transform: [{ translateY: 2 }] },
  choiceDisabled: { backgroundColor: '#101C45' },
  choiceText: { color: colors.cream, fontSize: 20, fontWeight: '800' },
  choiceTextDisabled: { color: colors.muted, opacity: 0.6 },
});
