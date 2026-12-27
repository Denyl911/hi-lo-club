import { Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ExerciseType } from '@bcg/engine';
import { CardView } from '../../src/components/Card';
import { Button } from '../../src/components/ui/Button';
import { Felt } from '../../src/components/ui';
import { useProgress } from '../../src/store';
import { dueSrsKeys } from '../../src/progress';
import { colors, fonts } from '../../src/theme';

interface Mode {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  detail: string;
  type?: ExerciseType;
  srs?: boolean;
}

const WEAK_SPOTS: { skill: 'valores' | 'pares' | 'mazo' | 'estrategia'; type: ExerciseType; title: string }[] = [
  { skill: 'valores', type: 'value-rapid', title: 'Valor relámpago' },
  { skill: 'pares', type: 'cancel-pair', title: 'Cancela el par' },
  { skill: 'mazo', type: 'count-shoe', title: 'Cuenta el mazo' },
  { skill: 'estrategia', type: 'strategy', title: '¿Qué jugada?' },
];

export default function PracticeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bests = useProgress((s) => s.bests);
  const mastery = useProgress((s) => s.mastery);
  const stars = useProgress((s) => s.stars);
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
    { icon: 'zap', title: 'Relámpago', detail: bests['value-rapid'] ? `Mejor ${bests['value-rapid'].correct}/${bests['value-rapid'].total}` : 'Sin récord', type: 'value-rapid' },
    { icon: 'layers', title: 'Cuenta el mazo', detail: bests['count-shoe']?.seconds ? `${bests['count-shoe'].seconds} s` : 'Sin récord', type: 'count-shoe' },
    { icon: 'eye', title: 'Cuenta la ronda', detail: bests['count-round'] ? `Mejor ${bests['count-round'].correct}/${bests['count-round'].total}` : 'Sin récord', type: 'count-round' },
    { icon: 'repeat', title: 'Repaso', detail: dueCount > 0 ? `${dueCount} pendientes` : mastery.estrategia ? `${mastery.estrategia.attempts} jugadas` : 'Sin récord', type: 'strategy', srs: true },
  ];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
      showsVerticalScrollIndicator={false}
    >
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
        {MODES.map((mode) => (
          <Pressable
            key={mode.title}
            accessibilityRole="button"
            onPress={() => (mode.srs ? playSrs() : mode.type && play(mode.type))}
            style={styles.row}
          >
            <View style={styles.iconTile}>
              <Feather name={mode.icon} size={20} color={colors.textSecondary} />
            </View>
            <Text style={styles.rowTitle}>{mode.title}</Text>
            <Text style={styles.rowDetail}>
              {mode.detail}
              {mode.type && (stars[mode.type] ?? 0) > 0 ? (
                <Text style={styles.rowStars}> {'★'.repeat(stars[mode.type]!)}</Text>
              ) : null}
            </Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 20, paddingBottom: 24, gap: 16 },
  title: { color: colors.text, fontFamily: fonts.semibold, fontSize: 28 },
  hero: { gap: 16, paddingVertical: 24 },
  heroEyebrow: { color: colors.cardFace, fontFamily: fonts.body, fontSize: 15 },
  cards: { flexDirection: 'row' },
  overlap: { marginLeft: -20, zIndex: 1 },
  heroTitle: { color: colors.cardFace, fontFamily: fonts.semibold, fontSize: 24 },
  list: { gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 60,
  },
  rowPressed: { backgroundColor: colors.raised },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { color: colors.text, fontFamily: fonts.body, fontSize: 17, flex: 1 },
  rowDetail: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  rowStars: { color: colors.accent },
});
