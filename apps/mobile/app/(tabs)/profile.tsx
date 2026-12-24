import { Pressable, ScrollView, Switch, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { CardBack } from '../../src/components/Card';
import { useProgress } from '../../src/store';
import { levelInfo, streakDays } from '../../src/progress';
import { colors, fmtSeconds } from '../../src/theme';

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
    <ScrollView style={styles.scroll} contentContainerStyle={styles.screen} showsVerticalScrollIndicator={false}>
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
          [pairAvg, 'por par'],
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
            Solo contadores locales (sesiones, drills, lecciones). No salen del dispositivo todavía.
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
          trackColor={{ false: colors.nightRaised, true: colors.gold }}
          thumbColor={colors.cream}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.night },
  screen: { padding: 20, paddingTop: 56, paddingBottom: 40, gap: 14 },
  title: { color: colors.cream, fontSize: 34, fontWeight: '800' },
  track: { height: 12, borderRadius: 999, backgroundColor: colors.nightRaised, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 999, backgroundColor: colors.gold },
  muted: { color: colors.muted, fontSize: 16 },
  stats: { flexDirection: 'row', gap: 12 },
  stat: {
    flex: 1,
    backgroundColor: colors.nightRaised,
    borderRadius: 20,
    paddingVertical: 18,
    alignItems: 'center',
    gap: 6,
  },
  statValue: { color: colors.gold, fontSize: 28, fontWeight: '800' },
  statLabel: { color: colors.muted, fontSize: 14, textAlign: 'center' },
  section: { color: colors.cream, fontSize: 24, fontWeight: '800', marginTop: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-around', gap: 8 },
  tileWrap: { width: '30%', alignItems: 'center', gap: 8 },
  tileUnlocked: {
    width: 96,
    height: 136,
    borderRadius: 16,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileGlyph: { color: colors.ink, fontSize: 26, fontWeight: '900' },
  tileLocked: { width: 96, height: 136, alignItems: 'center', justifyContent: 'center' },
  tileLockedText: {
    position: 'absolute',
    color: colors.muted,
    fontSize: 24,
    fontWeight: '800',
  },
  tileLabel: { color: colors.cream, fontSize: 14, textAlign: 'center', lineHeight: 18 },
  systemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.nightRaised,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 22,
    marginTop: 4,
  },
  systemLabel: { color: colors.cream, fontSize: 18 },
  systemValue: { color: colors.gold, fontSize: 18, fontWeight: '800' },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.nightRaised,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  privacyNote: { color: colors.muted, fontSize: 13, lineHeight: 18, marginTop: 6 },
});
