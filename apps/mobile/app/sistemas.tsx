import { Text, View, StyleSheet } from 'react-native';
import { getCountingSystem, type SystemId } from '@bcg/engine';
import { Felt } from '../src/components/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../src/theme';

const GROUPS: { ranks: string[]; value: string; color: string }[] = [
  { ranks: ['2', '3', '4', '5', '6'], value: '+1', color: colors.positive },
  { ranks: ['7', '8', '9'], value: '0', color: colors.cardFace },
  { ranks: ['10', 'J', 'Q', 'K', 'A'], value: '−1', color: colors.negativeSoft },
];

const OTHERS: { id: SystemId; name: string; desc: string }[] = [
  { id: 'ko', name: 'KO', desc: 'Sin cuenta verdadera' },
  { id: 'omega2', name: 'Omega II', desc: 'Valores dobles' },
  { id: 'wong-halves', name: 'Wong Halves', desc: 'Valores con medios' },
];

export default function SistemasScreen() {
  const insets = useSafeAreaInsets();
  const hilo = getCountingSystem('hilo');
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 16 }]}>
      <Text style={styles.title}>Sistemas</Text>

      <Felt style={styles.hilo}>
        <View style={styles.hiloHead}>
          <Text style={styles.hiloName}>Hi-Lo</Text>
          <View style={styles.activePill}>
            <Text style={styles.activeText}>Activo</Text>
          </View>
        </View>
        {GROUPS.map((group) => (
          <View key={group.value} style={styles.groupRow}>
            <View style={styles.chips}>
              {group.ranks.map((rank) => (
                <View key={rank} style={styles.chip}>
                  <Text style={styles.chipText}>{rank}</Text>
                </View>
              ))}
            </View>
            <Text style={[styles.groupValue, { color: group.color }]}>{group.value}</Text>
          </View>
        ))}
        <Text style={styles.hiloNote}>
          {Object.values(hilo.values).filter((v) => v === 1).length} rangos valen +1 · un mazo completo suma 0
        </Text>
      </Felt>

      <View style={styles.list}>
        {OTHERS.map((system) => (
          <View key={system.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowName}>{system.name}</Text>
              <Text style={styles.rowDesc}>{system.desc}</Text>
            </View>
            <Text style={styles.phase}>Fase 2</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20, gap: 16 },
  title: { color: colors.text, fontFamily: fonts.semibold, fontSize: 28 },
  hilo: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    alignItems: 'stretch',
    gap: 16,
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  hiloHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hiloName: { color: colors.cardFace, fontFamily: fonts.semibold, fontSize: 24 },
  activePill: { backgroundColor: colors.accent, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4 },
  activeText: { color: colors.bg, fontFamily: fonts.semibold, fontSize: 13 },
  groupRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: {
    width: 44,
    height: 48,
    borderRadius: 8,
    backgroundColor: colors.cardFace,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { color: colors.ink, fontFamily: fonts.semibold, fontSize: 16 },
  groupValue: {
    fontFamily: fonts.semibold,
    fontSize: 28,
    minWidth: 52,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  hiloNote: { color: colors.cardFace, fontFamily: fonts.body, fontSize: 13 },
  list: { gap: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    minHeight: 64,
  },
  rowName: { color: colors.text, fontFamily: fonts.semibold, fontSize: 17 },
  rowDesc: { color: colors.textSecondary, fontFamily: fonts.body, fontSize: 14, marginTop: 4 },
  phase: { color: colors.textMuted, fontFamily: fonts.body, fontSize: 13 },
});
