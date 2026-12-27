import type { ReactNode } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, fonts } from '../theme';

/** Momento de la mesa: panel de fieltro. El chrome vive fuera, en neutro. */
export function Felt({ children, style }: { children: ReactNode; style?: object }) {
  return <View style={[styles.felt, style]}>{children}</View>;
}

/** Cerrar + barra de progreso + "3/10" usado por cada drill. */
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
        <Feather name="x" size={20} color={colors.textSecondary} />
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

/** Botón de respuesta sobre el fieltro. */
export function ChoiceButton({
  label,
  onPress,
  disabled = false,
  flex = 1,
  correct = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  flex?: number;
  correct?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled, selected: correct }}
      style={[styles.choice, { flex }, disabled && styles.choiceDisabled, correct && styles.choiceCorrect]}
    >
      {correct && <Feather name="check" size={18} color={colors.bg} />}
      <Text style={[styles.choiceText, disabled && styles.choiceTextDisabled, correct && styles.choiceTextCorrect]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  felt: {
    flex: 1,
    backgroundColor: colors.felt,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.feltBorder,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  close: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.97 }] },
  track: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.raised,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 4, backgroundColor: colors.accent },
  counter: {
    color: colors.textSecondary,
    fontFamily: fonts.semibold,
    fontSize: 14,
    minWidth: 40,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  choice: {
    minHeight: 56,
    borderRadius: 12,
    backgroundColor: colors.raised,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 8,
  },
  choiceDisabled: { backgroundColor: colors.surface },
  choiceCorrect: { backgroundColor: colors.positive, borderColor: colors.positive, transform: [{ scale: 1.04 }] },
  choiceTextCorrect: { color: colors.bg },
  choiceText: { color: colors.text, fontFamily: fonts.semibold, fontSize: 18 },
  choiceTextDisabled: { color: colors.textMuted },
});
