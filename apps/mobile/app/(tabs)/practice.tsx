import { Pressable, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import type { ExerciseType } from '@bcg/engine';
import { CardView } from '../../src/components/Card';
import { Button } from '../../src/components/ui/Button';
import { Felt } from '../../src/components/ui';
import { useProgress } from '../../src/store';
import { dueSrsKeys } from '../../src/progress';
import { colors } from '../../src/theme';

interface Mode {
  icon: string;
  title: string;
  detail: string;
  type?: ExerciseType;
  srs?: boolean;
}

const WEAK_SPOTS: Array<{ skill: 'valores' | 'pares' | 'mazo' | 'estrategia'; type: ExerciseType; title: string }> = [
  { skill: 'valores', type: 'value-rapid', title: 'Valor relámpago' },
  { skill: 'pares', type: 'cancel-pair', title: 'Cancela el par' },
  { skill: 'mazo', type: 'count-shoe', title: 'Cuenta el mazo' },
  { skill: 'estrategia', type: 'strategy', title: '¿Qué jugada?' },
];

export default function PracticeScreen() {
  const router = useRouter();
  const bests = useProgress((s) => s.bests);
  const mastery = useProgress((s) => s.mastery);
  const srsCards = useProgress((s) => s.srsCards);
  const play = (type: ExerciseType) => router.push({ pathname: '/drill', params: { type } });
  const playSrs = () => router.push({ pathname: '/drill', params: { type: 'strategy', srs: '1' } });
  const dueCount = dueSrsKeys(srsCards).length;

  const tried = WEAK_SPOTS.filter((spot) => mastery[spot.skill]);
  const weakest = tried.length
    ? tried.reduce((worst, spot) =>
        mastery[spot.skill]!.mastery < mastery[worst.skill]!.mastery ? spot : worst,
      )
    : WEAK_SPOTS[1]!;

  const MODES: Mode[] = [
    { icon: '±1', title: 'Relámpago', detail: bests['value-rapid'] ? `Récord ${bests['value-rapid'].correct}/${bests['value-rapid'].total}` : 'Nuevo', type: 'value-rapid' },
    { icon: '52', title: 'Cuenta el mazo', detail: bests['count-shoe']?.seconds ? `${bests['count-shoe'].seconds} s` : 'Nuevo', type: 'count-shoe' },
    { icon: '♠', title: 'Cuenta la ronda', detail: bests['count-round'] ? `${bests['count-round'].correct}/${bests['count-round'].total}` : 'Nuevo', type: 'count-round' },
    { icon: '↻', title: 'Repaso', detail: dueCount > 0 ? `${dueCount} pendientes` : mastery.estrategia ? `${mastery.estrategia.attempts} hechas` : 'Nuevo', type: 'strategy', srs: true },
    { icon: '21', title: 'Mesa', detail: 'Pronto' },
  ];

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
        <Text style={styles.heroTitle}>{weakest.title}</Text>
        <Button label="Entrenar" onPress={() => play(weakest.type)} />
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
              onPress={() => (mode.srs ? playSrs() : mode.type && play(mode.type))}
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
  hero: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto', minHeight: 340, gap: 14, paddingVertical: 22 },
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
