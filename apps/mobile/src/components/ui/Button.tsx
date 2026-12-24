import { Pressable, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

/** Primary gold button with the 3D lower edge from the redesign. */
export function Button({ label, onPress, disabled = false }: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.gold,
    borderRadius: 20,
    borderBottomWidth: 5,
    borderBottomColor: colors.goldDark,
    minHeight: 58,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.85, transform: [{ translateY: 2 }] },
  disabled: { opacity: 0.45 },
  label: { color: colors.night, fontSize: 19, fontWeight: '800' },
});
