import { Text, View, StyleSheet } from 'react-native';
import { getCountingSystem, type SystemId } from '@bcg/engine';
import { Felt } from '../src/components/ui';
import { colors } from '../src/theme';

const GROUPS: Array<{ ranks: string[]; value: string; color: string }> = [
  { ranks: ['2', '3', '4', '5', '6'], value: '+1', color: colors.mint },
  { ranks: ['7', '8', '9'], value: '0', color: colors.cream },
  { ranks: ['10', 'J', 'Q', 'K', 'A'], value: '−1', color: colors.salmon },
];

const OTHERS: Array<{ id: SystemId; name: string; desc: string; dots: number }> = [
  { id: 'ko', name: 'KO', desc: 'Sin cuenta verdadera. Pronto', dots: 1 },
  { id: 'omega2', name: 'Omega II', desc: 'Valores dobles. Pronto', dots: 2 },
  { id: 'wong-halves', name: 'Wong Halves', desc: 'Valores con medios. Pronto', dots: 3 },
];

export default function SistemasScreen() {
  const hilo = getCountingSystem('hilo');
  return (
    <View style={styles.screen}>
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
          {Object.values(hilo.values).filter((v) => v === 1).length} cartas +1 · balanceado
        </Text>
      </Felt>

      <View style={styles.list}>
        {OTHERS.map((system) => (
          <View key={system.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowName}>{system.name}</Text>
              <Text style={styles.rowDesc}>{system.desc}</Text>
            </View>
            <View style={styles.dots}>
              {[0, 1, 2].map((i) => (
                <View key={i} style={[styles.dot, i < system.dots && styles.dotOn]} />
              ))}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night, padding: 20, paddingTop: 56, gap: 16 },
  title: { color: colors.cream, fontSize: 34, fontWeight: '800' },
  hilo: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    minHeight: 330,
    alignItems: 'stretch',
    borderColor: colors.gold,
    borderWidth: 2,
    gap: 14,
    paddingVertical: 24,
  },
  hiloHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hiloName: { color: colors.cream, fontSize: 32, fontWeight: '800' },
  activePill: { backgroundColor: colors.gold, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 7 },
  activeText: { color: colors.night, fontSize: 15, fontWeight: '800' },
  groupRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: {
    width: 44,
    height: 48,
    borderRadius: 10,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  groupValue: { fontSize: 34, fontWeight: '900', minWidth: 52, textAlign: 'right' },
  hiloNote: { color: colors.muted, fontSize: 13 },
  list: { gap: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.nightRaised,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 18,
    gap: 12,
  },
  rowName: { color: colors.cream, fontSize: 20, fontWeight: '800' },
  rowDesc: { color: colors.muted, fontSize: 14, marginTop: 2 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#2A3A75' },
  dotOn: { backgroundColor: colors.gold },
});
