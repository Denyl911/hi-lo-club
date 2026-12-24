import { useState } from 'react';
import { Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { colors } from '../../src/theme';

const HEADER = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'A'];

type Tab = 'Duros' | 'Suaves' | 'Pares';

const TABLES: Record<Tab, Array<[string, string[]]>> = {
  Duros: [
    ['5–8', Array(10).fill('H')],
    ['9', ['H', 'D', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H']],
    ['10', ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'H', 'H']],
    ['11', ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'H']],
    ['12', ['H', 'H', 'S', 'S', 'S', 'H', 'H', 'H', 'H', 'H']],
    ['13–14', ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'H', 'H', 'H']],
    ['15', ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'H', 'R', 'H']],
    ['16', ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'R', 'R', 'R']],
    ['17+', Array(10).fill('S')],
  ],
  Suaves: [
    ['A,2–3', ['H', 'H', 'H', 'D', 'D', 'H', 'H', 'H', 'H', 'H']],
    ['A,4–5', ['H', 'H', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H']],
    ['A,6', ['H', 'D', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H']],
    ['A,7', ['S', 'Ds', 'Ds', 'Ds', 'Ds', 'S', 'S', 'H', 'H', 'H']],
    ['A,8', Array(10).fill('S')],
    ['A,9', Array(10).fill('S')],
  ],
  Pares: [
    ['2,2', ['P', 'P', 'P', 'P', 'P', 'P', 'H', 'H', 'H', 'H']],
    ['3,3', ['P', 'P', 'P', 'P', 'P', 'P', 'H', 'H', 'H', 'H']],
    ['4,4', ['H', 'H', 'H', 'P', 'P', 'H', 'H', 'H', 'H', 'H']],
    ['5,5', ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'H', 'H']],
    ['6,6', ['P', 'P', 'P', 'P', 'P', 'H', 'H', 'H', 'H', 'H']],
    ['7,7', ['P', 'P', 'P', 'P', 'P', 'P', 'H', 'H', 'H', 'H']],
    ['8,8', Array(10).fill('P')],
    ['9,9', ['P', 'P', 'P', 'P', 'P', 'S', 'P', 'P', 'S', 'S']],
    ['10,10', Array(10).fill('S')],
    ['A,A', Array(10).fill('P')],
  ],
};

const CELL_COLORS: Record<string, { bg: string; fg: string }> = {
  H: { bg: colors.hitCell, fg: colors.ink },
  S: { bg: colors.standCell, fg: '#3B0F0A' },
  D: { bg: colors.gold, fg: colors.night },
  Ds: { bg: colors.gold, fg: colors.night },
  P: { bg: colors.splitCell, fg: colors.ink },
  R: { bg: colors.renderCell, fg: colors.cream },
};

const LEGEND: Record<Tab, Array<[string, string]>> = {
  Duros: [
    ['H pedir', 'H'],
    ['S plantarse', 'S'],
    ['D doblar (si no, pedir)', 'D'],
    ['R rendirse (si no, pedir)', 'R'],
  ],
  Suaves: [
    ['H pedir', 'H'],
    ['S plantarse', 'S'],
    ['D doblar (si no, pedir)', 'D'],
    ['Ds doblar (si no, plantarse)', 'Ds'],
  ],
  Pares: [
    ['H pedir', 'H'],
    ['S plantarse', 'S'],
    ['D doblar (si no, pedir)', 'D'],
    ['P dividir', 'P'],
  ],
};

export default function GuideScreen() {
  const [tab, setTab] = useState<Tab>('Duros');
  const rows = TABLES[tab];

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Guía</Text>

        <View style={styles.segments}>
          {(['Duros', 'Suaves', 'Pares'] as Tab[]).map((name) => {
            const active = name === tab;
            return (
              <Pressable
                key={name}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setTab(name)}
                style={[styles.segment, active && styles.segmentActive]}
              >
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{name}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.table}>
          <View style={styles.headRow}>
            <Text style={[styles.headCell, styles.rowHead]}>Mano</Text>
            {HEADER.map((label) => (
              <Text key={label} style={styles.headCell}>
                {label}
              </Text>
            ))}
          </View>
          {rows.map(([label, cells]) => (
            <View key={label} style={styles.row}>
              <Text style={[styles.rowHead, styles.rowHeadLabel]}>{label}</Text>
              {cells.map((cell, i) => {
                const c = CELL_COLORS[cell] ?? CELL_COLORS.H;
                return (
                  <View key={`${label}-${i}`} style={[styles.cell, { backgroundColor: c!.bg }]}>
                    <Text style={[styles.cellText, { color: c!.fg }]}>{cell}</Text>
                  </View>
                );
              })}
            </View>
          ))}
        </View>

        <View style={styles.legend}>
          {LEGEND[tab].map(([text, code]) => {
            const c = CELL_COLORS[code]!;
            return (
              <View key={text} style={[styles.chip, { backgroundColor: c.bg }]}>
                <Text style={[styles.chipText, { color: c.fg }]}>{text}</Text>
              </View>
            );
          })}
        </View>

        <Text style={styles.note}>4–8 mazos, S17, DAS, rendición tardía</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night },
  content: { padding: 20, paddingTop: 56, paddingBottom: 32, gap: 16 },
  title: { color: colors.cream, fontSize: 34, fontWeight: '800' },
  segments: {
    flexDirection: 'row',
    backgroundColor: colors.nightRaised,
    borderRadius: 20,
    padding: 5,
    gap: 4,
  },
  segment: { flex: 1, paddingVertical: 14, borderRadius: 16, alignItems: 'center' },
  segmentActive: { backgroundColor: colors.gold },
  segmentText: { color: colors.muted, fontSize: 17, fontWeight: '700' },
  segmentTextActive: { color: colors.night },
  table: {
    backgroundColor: colors.nightRaised,
    borderRadius: 20,
    padding: 10,
    gap: 2,
  },
  headRow: { flexDirection: 'row', alignItems: 'center', paddingBottom: 6 },
  headCell: { flex: 1, textAlign: 'center', color: colors.cream, fontSize: 13, fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'stretch', gap: 2, marginTop: 2 },
  rowHead: { width: 52, flex: 0, textAlign: 'right', paddingRight: 8 },
  rowHeadLabel: {
    color: colors.cream,
    fontSize: 12,
    fontWeight: '800',
    textAlignVertical: 'center',
    alignSelf: 'center',
  },
  cell: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: { fontSize: 13, fontWeight: '800' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  chipText: { fontSize: 15, fontWeight: '600' },
  note: { color: colors.muted, fontSize: 15 },
});
