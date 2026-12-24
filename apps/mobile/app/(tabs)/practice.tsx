import { Pressable, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import type { ExerciseType } from '@bcg/engine';
import { CardView } from '../../src/components/Card';
import { Button } from '../../src/components/ui/Button';
import { Felt } from '../../src/components/ui';
import { colors } from '../../src/theme';

interface Mode {
  icon: string;
  title: string;
  detail: string;
  type?: ExerciseType;
}

const MODES: Mode[] = [
  { icon: '±1', title: 'Relámpago', detail: 'Récord 42', type: 'value-rapid' },
  { icon: '52', title: 'Cuenta el mazo', detail: '48 s', type: 'count-shoe' },
  { icon: '♠', title: 'Cuenta la ronda', detail: 'Nuevo', type: 'count-round' },
  { icon: '↻', title: 'Repaso', detail: '10 hoy', type: 'strategy' },
  { icon: '21', title: 'Mesa', detail: 'Pronto' },
];

export default function PracticeScreen() {
  const router = useRouter();
  const play = (type: ExerciseType) => router.push({ pathname: '/drill', params: { type } });

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Práctica</Text>

      <Felt style={styles.hero}>
        <Text style={styles.heroEyebrow}>Tu punto débil</Text>
        <View style={styles.cards}>
          <CardView rank="Q" suit="diamonds" size={104} rotate={-6} />
          <View style={styles.overlap}>
            <CardView rank="4" suit="clubs" size={104} rotate={5} />
          </View>
        </View>
        <Text style={styles.heroTitle}>Cancela el par</Text>
        <Button label="Entrenar" onPress={() => play('cancel-pair')} />
      </Felt>

      <View style={styles.list}>
        {MODES.map((mode) => {
          const disabled = !mode.type;
          return (
            <Pressable
              key={mode.title}
              accessibilityRole="button"
              accessibilityState={{ disabled }}
              disabled={disabled}
              onPress={() => mode.type && play(mode.type)}
              style={[styles.row, disabled && styles.rowDisabled]}
            >
              <View style={[styles.iconTile, disabled && styles.iconTileDisabled]}>
                <Text style={[styles.iconText, disabled && styles.iconTextDisabled]}>{mode.icon}</Text>
              </View>
              <Text style={[styles.rowTitle, disabled && styles.dim]}>{mode.title}</Text>
              <Text style={[styles.rowDetail, disabled && styles.dim]}>{mode.detail}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night, padding: 20, paddingTop: 56, gap: 16 },
  title: { color: colors.cream, fontSize: 34, fontWeight: '800' },
  hero: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto', gap: 14, paddingVertical: 22 },
  heroEyebrow: { color: colors.cream, fontSize: 16 },
  cards: { flexDirection: 'row', marginLeft: -16 },
  overlap: { marginLeft: -18, zIndex: 1 },
  heroTitle: { color: colors.cream, fontSize: 28, fontWeight: '800' },
  list: { gap: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.nightRaised,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 68,
  },
  rowDisabled: { opacity: 0.55 },
  iconTile: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconTileDisabled: { backgroundColor: colors.nightRaised },
  iconText: { color: colors.ink, fontSize: 19, fontWeight: '900' },
  iconTextDisabled: { color: colors.muted },
  rowTitle: { color: colors.cream, fontSize: 19, fontWeight: '700', flex: 1 },
  rowDetail: { color: colors.muted, fontSize: 15 },
  dim: { color: colors.muted },
});
