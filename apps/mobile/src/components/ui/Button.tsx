import { Pressable, Text, StyleSheet } from 'react-native';
import { colors, fonts } from '../../theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
}

/** Acción principal en claro sobre oscuro; la secundaria, superficie raised. */
export function Button({ label, onPress, disabled = false, variant = 'primary' }: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' ? styles.secondary : styles.primary,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Text style={[styles.label, variant === 'secondary' && styles.labelSecondary]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    minHeight: 52,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.text },
  secondary: { backgroundColor: colors.raised, borderWidth: 1, borderColor: colors.line },
  pressed: { transform: [{ scale: 0.97 }] },
  disabled: { opacity: 0.45 },
  label: { color: colors.bg, fontFamily: fonts.semibold, fontSize: 17 },
  labelSecondary: { color: colors.text },
});
