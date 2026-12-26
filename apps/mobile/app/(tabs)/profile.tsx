import { Pressable, ScrollView, Switch, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CardBack } from '../../src/components/Card';
import { useProgress } from '../../src/store';
import { levelInfo, streakDays } from '../../src/progress';
import { colors, fonts, fmtSeconds } from '../../src/theme';

interface Achievement {
  label: string;
  glyph?: string;
  text?: string;
  done?: boolean;
}

const LEVEL_NAMES = ['Turista de casino', 'Contador novel', 'Ojo de pitón', 'Tiburón de fieltro'];

function AchievementTile({ item }: { item: Achievement }) {
  return (
    <View style={styles.tileWrap}>
      {item.done ? (
        <View style={styles.tileUnlocked}>
          <Text style={styles.tileGlyph}>{item.glyph}</Text>
        </View>
      ) : (
        <View style={styles.tileLocked}>
          <CardBack width={96} height={136} />
          <Text style={styles.tileLockedText}>{item.text}</Text>
        </View>
      )}
      <Text style={styles.tileLabel}>{item.label}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const xp = useProgress((s) => s.xp);
  const daily = useProgress((s) => s.daily);
  const goalXp = useProgress((s) => s.goalXp);
  const bests = useProgress((s) => s.bests);
  const mastery = useProgress((s) => s.mastery);
  const shoeExact = useProgress((s) => s.shoeExact);
  const telemetryOptIn = useProgress((s) => s.telemetryOptIn);
  const telemetry = useProgress((s) => s.telemetry);
  const setTelemetryOptIn = useProgress((s) => s.setTelemetryOptIn);

  const { level, into, faltan } = levelInfo(xp);
  const streak = streakDays(daily, goalXp);
  const shoeSeconds = bests['count-shoe']?.seconds;
  const pairAvg = bests['cancel-pair'] ? fmtSeconds(bests['cancel-pair'].avgMs / 1000) : '—';

  const ACHIEVEMENTS: Achievement[] = [
    { label: 'Primer mazo exacto', glyph: 'A ♠', done: shoeExact },
    { label: 'Mazo veloz', text: '40s', done: shoeSeconds !== undefined && shoeSeconds <= 40 },
    { label: 'Jugadas seguidas', text: '50', done: (mastery.estrategia?.bestStreak ?? 0) >= 50 },
    { label: 'Días de racha', text: '7', done: streak >= 7 },
    { label: 'Días de racha', text: '30', done: streak >= 30 },
  ];
  const achieved = ACHIEVEMENTS.filter((a) => a.done).length;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.screen, { paddingTop: insets.top + 16 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>{LEVEL_NAMES[level - 1] ?? `Nivel ${level}`}</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${into}%` }]} />
      </View>
      <Text style={styles.muted}>
        Faltan {faltan} XP para el nivel {level + 1}
      </Text>

      <View style={styles.stats}>
        {[
          [String(streak), streak === 1 ? 'día de racha' : 'días de racha'],
          [shoeSeconds !== undefined ? `${shoeSeconds} s` : '—', 'mejor mazo'],
          [pairAvg, 'tiempo por par'],
        ].map(([value, label]) => (
          <View key={label} style={styles.stat}>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.section}>Logros, {achieved} de 5</Text>
      <View style={styles.grid}>
        {ACHIEVEMENTS.map((item) => (
          <AchievementTile key={item.label + (item.text ?? '')} item={item} />
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/sistemas')}
        style={styles.systemRow}
      >
        <Text style={styles.systemLabel}>Sistema de conteo</Text>
        <Text style={styles.systemValue}>Hi-Lo</Text>
      </Pressable>

      <Text style={styles.section}>Privacidad</Text>
      <View style={styles.privacyRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.systemLabel}>Compartir métricas anónimas</Text>
          <Text style={styles.privacyNote}>
            Solo contadores guardados en este dispositivo (sesiones, drills y lecciones). Nada se comparte por ahora.
          </Text>
          {telemetryOptIn && (
            <Text style={styles.privacyNote}>
              {telemetry.sessions} sesiones · {telemetry.drillsFinished} drills · {telemetry.lessonsCompleted} lecciones
            </Text>
          )}
        </View>
        <Switch
          value={telemetryOptIn}
          onValueChange={setTelemetryOptIn}
          accessibilityLabel="Compartir métricas anónimas"
          trackColor={{ false: colors.raised, true: colors.accent }}
          thumbColor={colors.text}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  screen: { paddingHorizontal: 20, paddingBottom: 32, gap: 16 },
  title: { color: colors.text, fontFamily: fonts.semibold, fontSize: 28 },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.raised, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, backgroundColor: colors.accent },
  muted: { color: colors.textSecondary, fontFamily: fonts.body, fontSize: 14 },
  stats: { flexDirection: 'row', gap: 12 },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 24,
    fontVariant: ['tabular-nums'],
  },
  statLabel: { color: colors.textMuted, fontFamily: fonts.body, fontSize: 13, textAlign: 'center' },
  section: { color: colors.text, fontFamily: fonts.semibold, fontSize: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-around', gap: 8 },
  tileWrap: { width: '30%', alignItems: 'center', gap: 8 },
  tileUnlocked: {
    width: 96,
    height: 136,
    borderRadius: 12,
    backgroundColor: colors.cardFace,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileGlyph: { color: colors.ink, fontFamily: fonts.semibold, fontSize: 24 },
  tileLocked: { width: 96, height: 136, alignItems: 'center', justifyContent: 'center' },
  tileLockedText: {
    position: 'absolute',
    color: colors.cardFace,
    fontFamily: fonts.semibold,
    fontSize: 20,
  },
  tileLabel: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  systemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 16,
    minHeight: 56,
  },
  systemLabel: { color: colors.text, fontFamily: fonts.body, fontSize: 16 },
  systemValue: { color: colors.textSecondary, fontFamily: fonts.semibold, fontSize: 15 },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 16,
  },
  privacyNote: { color: colors.textSecondary, fontFamily: fonts.body, fontSize: 13, lineHeight: 18, marginTop: 4 },
});
