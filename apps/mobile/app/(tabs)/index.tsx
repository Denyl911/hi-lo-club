import { Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CardView } from '../../src/components/Card';
import { Button } from '../../src/components/ui/Button';
import { Felt } from '../../src/components/ui';
import { useProgress } from '../../src/store';
import { lessonsById } from '@bcg/content';
import type { Rank, Suit } from '@bcg/engine';
import { applyStreakFreezes, dueSrsKeys, isSkillDone, recommendToday, todayKey, type Skill } from '../../src/progress';
import { colors, fonts } from '../../src/theme';

type StepState = 'done' | 'current' | 'locked';

export default function TodayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const daily = useProgress((s) => s.daily);
  const goalXp = useProgress((s) => s.goalXp);
  const mastery = useProgress((s) => s.mastery);

  const streakInfo = applyStreakFreezes(daily, goalXp);
  const streak = streakInfo.streak;
  const todayXp = daily[todayKey()] ?? 0;
  const secuencia: { label: string; skill: 'valores' | 'pares' | 'mazo' }[] = [
    { label: 'Valores', skill: 'valores' },
    { label: 'Pares', skill: 'pares' },
    { label: 'Cuenta', skill: 'mazo' },
  ];
  let unlocked = true;
  const STEPS = secuencia.map((step) => {
    const done = isSkillDone(mastery[step.skill]);
    const state: StepState = !unlocked ? 'locked' : done ? 'done' : 'current';
    if (!done) unlocked = false;
    return { ...step, state };
  });

  const completedLessons = useProgress((s) => s.completedLessons);
  const srsCards = useProgress((s) => s.srsCards);
  const dueCount = dueSrsKeys(srsCards).length;
  const rec = recommendToday({ completedLessons, mastery, dueSrsCount: dueCount });

  const SKILL_LABELS: Record<Skill, string> = {
    valores: 'Valores',
    pares: 'Pares',
    corrida: 'la cuenta corrida',
    mazo: 'cuenta el mazo',
    ronda: 'cuenta la ronda',
    estrategia: 'la estrategia',
    'est-duros': 'los duros',
    'est-suaves': 'las suaves',
    'est-pares': 'los pares de estrategia',
    'est-rendirse': 'rendirse',
  };
  const DRILL_TITLES: Record<string, string> = {
    'value-rapid': 'Valor relámpago',
    'cancel-pair': 'Cancela el par',
    'count-sequence': 'Cuenta corrida',
    'count-shoe': 'Cuenta el mazo',
    'count-round': 'Cuenta la ronda',
    strategy: '¿Qué jugada?',
  };
  const title =
    rec.kind === 'lesson'
      ? (lessonsById.get(rec.lessonId)?.title ?? 'Siguiente lección')
      : rec.srs
        ? 'Repaso espaciado'
        : (DRILL_TITLES[rec.type] ?? 'Practicar');
  const eyebrow =
    rec.kind === 'lesson' ? 'Siguiente paso' : rec.reason === 'due' ? 'Repaso pendiente' : rec.reason === 'blocked' ? 'Para seguir avanzando' : 'Tu punto débil';
  const subtitle =
    rec.kind === 'lesson'
      ? 'Continúa el Camino'
      : rec.reason === 'due'
        ? dueCount === 1
          ? '1 jugada por repasar'
          : `${dueCount} jugadas por repasar`
        : rec.reason === 'blocked'
          ? `Refuerza ${SKILL_LABELS[rec.skill]} y se desbloquea el siguiente paso`
          : `Toca ${SKILL_LABELS[rec.skill]}`;
  const cardPair: [Rank, Suit][] =
    rec.kind === 'lesson'
      ? [
          ['A', 'spades'],
          ['K', 'hearts'],
        ]
      : rec.srs
        ? [
            ['8', 'clubs'],
            ['8', 'diamonds'],
          ]
        : rec.type === 'value-rapid'
          ? [
              ['4', 'clubs'],
              ['9', 'spades'],
            ]
          : rec.type === 'count-sequence'
            ? [
                ['3', 'hearts'],
                ['9', 'clubs'],
              ]
            : rec.type === 'count-shoe'
              ? [
                  ['2', 'diamonds'],
                  ['A', 'spades'],
                ]
              : rec.type === 'count-round'
                ? [
                    ['Q', 'diamonds'],
                    ['4', 'clubs'],
                  ]
                : rec.type === 'strategy'
                  ? [
                      ['J', 'clubs'],
                      ['6', 'spades'],
                    ]
                  : [
                      ['K', 'spades'],
                      ['5', 'hearts'],
                    ];
  const play = () =>
    rec.kind === 'lesson'
      ? router.push({ pathname: '/lesson', params: { id: rec.lessonId } })
      : rec.srs
        ? router.push({ pathname: '/drill', params: { type: 'strategy', srs: '1' } })
        : router.push({ pathname: '/drill', params: { type: rec.type } });

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.streakRow}>
          <Text style={styles.meta}>
            Racha: {streak} {streak === 1 ? 'día' : 'días'}
          </Text>
          {streakInfo.freezes > 0 && (
            <Text style={styles.meta}>
              <Feather name="shield" size={13} color={colors.accent} /> {streakInfo.freezes}
            </Text>
          )}
        </View>
        <Text style={styles.meta}>
          {todayXp}/{goalXp} XP
        </Text>
      </View>

      <Felt style={styles.hero}>
        <View style={styles.cards}>
          <CardView rank={cardPair[0]![0]} suit={cardPair[0]![1]} size={144} rotate={-8} />
          <View style={styles.overlap}>
            <CardView rank={cardPair[1]![0]} suit={cardPair[1]![1]} size={144} rotate={7} />
          </View>
        </View>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </Felt>

      <Button label="Jugar" onPress={play} />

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
                <Feather name="check" size={24} color={colors.bg} />
              ) : (
                <Text style={[styles.num, step.state === 'locked' && styles.numLocked]}>{i + 1}</Text>
              )}
            </View>
            <Text style={styles.stepLabel}>{step.label}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 24, gap: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  meta: {
    color: colors.textSecondary,
    fontFamily: fonts.semibold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  hero: { minHeight: 320 },
  cards: { flexDirection: 'row', alignItems: 'center' },
  overlap: { marginLeft: -20, zIndex: 1 },
  eyebrow: {
    color: colors.accent,
    fontFamily: fonts.semibold,
    fontSize: 13,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginTop: 16,
  },
  title: {
    color: colors.cardFace,
    fontFamily: fonts.semibold,
    fontSize: 32,
    textAlign: 'center',
    lineHeight: 40,
    marginTop: 8,
  },
  subtitle: {
    color: colors.cardFace,
    opacity: 0.8,
    fontFamily: fonts.body,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 6,
  },
  steps: { flexDirection: 'row', justifyContent: 'space-around' },
  step: { alignItems: 'center', gap: 8, minWidth: 72, minHeight: 44 },
  circle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleDone: { backgroundColor: colors.positive },
  circleCurrent: { backgroundColor: colors.accent },
  circleLocked: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  num: { color: colors.bg, fontFamily: fonts.semibold, fontSize: 20, fontVariant: ['tabular-nums'] },
  numLocked: { color: colors.textMuted },
  stepLabel: { color: colors.textSecondary, fontFamily: fonts.body, fontSize: 14 },
});
