import { Pressable, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { CardBack } from '../../src/components/Card';
import { colors } from '../../src/theme';

interface Achievement {
  label: string;
  glyph?: string;
  text?: string;
  done?: boolean;
}

// shortcut: progreso ficticio de las maquetas; se conecta a la persistencia en Fase 1.
const ACHIEVEMENTS: Achievement[] = [
  { label: 'Primer mazo exacto', glyph: 'A ♠', done: true },
  { label: 'Mazo veloz', text: '40s' },
  { label: 'Jugadas seguidas', text: '50' },
  { label: 'Días de racha', text: '7' },
  { label: 'Días de racha', text: '30' },
];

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
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Turista de casino</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: '38%' }]} />
      </View>
      <Text style={styles.muted}>Faltan 35 XP para el nivel 2</Text>

      <View style={styles.stats}>
        {[
          ['1', 'día de racha'],
          ['48 s', 'mejor mazo'],
          ['1,3 s', 'por par'],
        ].map(([value, label]) => (
          <View key={label} style={styles.stat}>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.section}>Logros, 1 de 5</Text>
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
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night, padding: 20, paddingTop: 56, gap: 14 },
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
});
