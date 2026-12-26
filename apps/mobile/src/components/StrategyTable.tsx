import { useState } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { colors, fonts } from '../theme';
import { TABLES, HEADER, type StrategyTab, type StrategyCellRef } from '../strategyTable';

const CELL_COLORS: Record<string, { bg: string; fg: string }> = {
  H: { bg: colors.hitCell, fg: colors.ink },
  S: { bg: colors.standCell, fg: colors.ink },
  D: { bg: colors.doubleCell, fg: colors.ink },
  Ds: { bg: colors.doubleCell, fg: colors.ink },
  P: { bg: colors.splitCell, fg: colors.ink },
  R: { bg: colors.surrenderCell, fg: colors.cardFace },
};

const ACTION_TEXT: Record<string, string> = {
  H: 'pedir',
  S: 'plantarse',
  D: 'doblar (si no, pedir)',
  Ds: 'doblar (si no, plantarse)',
  P: 'dividir',
  R: 'rendirse (si no, pedir)',
};

const LEGEND: Record<StrategyTab, string[]> = {
  Duros: ['H', 'S', 'D', 'R'],
  Suaves: ['H', 'S', 'D', 'Ds'],
  Pares: ['H', 'S', 'D', 'P'],
};

interface StrategyTableProps {
  highlight?: StrategyCellRef | null;
  compact?: boolean;
  onCellPress?: (cell: StrategyCellRef & { code: string }) => void;
}

export function StrategyTable({ highlight, compact = false, onCellPress }: StrategyTableProps) {
  const [tab, setTab] = useState<StrategyTab>(highlight?.tab ?? 'Duros');
  const [selected, setSelected] = useState<{ row: number; col: number } | null>(() => {
    if (!highlight) return null;
    const rowIndex = TABLES[highlight.tab].findIndex(([label]) => label === highlight.row);
    const colIndex = HEADER.indexOf(highlight.col);
    return rowIndex >= 0 && colIndex >= 0 ? { row: rowIndex, col: colIndex } : null;
  });
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [crossRow, setCrossRow] = useState<number | null>(null);
  const [crossCol, setCrossCol] = useState<number | null>(null);

  // Ajuste durante el render (patrón oficial de React): si cambia la celda
  // destacada, sincroniza pestaña y selección sin pasar por un efecto.
  const [prevHighlight, setPrevHighlight] = useState(highlight);
  if (highlight !== prevHighlight) {
    setPrevHighlight(highlight);
    if (highlight) {
      setTab(highlight.tab);
      const rows = TABLES[highlight.tab];
      const rowIndex = rows.findIndex(([label]) => label === highlight.row);
      const colIndex = HEADER.indexOf(highlight.col);
      if (rowIndex >= 0 && colIndex >= 0) setSelected({ row: rowIndex, col: colIndex });
    }
  }

  const rows = TABLES[tab];
  const switchTab = (next: StrategyTab) => {
    setTab(next);
    setSelected(null);
    setSelectedCode(null);
    setCrossRow(null);
    setCrossCol(null);
  };

  const selectedCodeNow = selected ? rows[selected.row]![1][selected.col] : undefined;

  return (
    <View style={compact ? styles.compactGap : styles.gap}>
      <View style={styles.segments}>
        {(['Duros', 'Suaves', 'Pares'] as StrategyTab[]).map((name) => {
          const active = name === tab;
          return (
            <Pressable
              key={name}
              accessibilityRole="button"
              accessibilityLabel={`Tabla de ${name}`}
              accessibilityState={{ selected: active }}
              onPress={() => switchTab(name)}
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
          {HEADER.map((label, colIndex) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={`Columna del crupier ${label}`}
              accessibilityState={{ selected: crossCol === colIndex }}
              onPress={() => setCrossCol(crossCol === colIndex ? null : colIndex)}
              style={[styles.headCellFlex, crossCol === colIndex && styles.crossActive]}
            >
              <Text style={[styles.headCell, crossCol === colIndex && styles.crossText]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        {rows.map(([label, cells], rowIndex) => (
          <View key={label} style={styles.row}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Fila ${label}`}
              accessibilityState={{ selected: crossRow === rowIndex }}
              onPress={() => setCrossRow(crossRow === rowIndex ? null : rowIndex)}
              style={[styles.rowHead, crossRow === rowIndex && styles.crossActive]}
            >
              <Text style={[styles.rowHeadLabel, crossRow === rowIndex && styles.crossText]}>{label}</Text>
            </Pressable>
            {cells.map((cell, colIndex) => {
              const c = CELL_COLORS[cell] ?? CELL_COLORS.H!;
              const isSelected = selected?.row === rowIndex && selected?.col === colIndex;
              const isTarget =
                highlight?.tab === tab && highlight.row === label && highlight.col === HEADER[colIndex];
              const dimmed =
                (selectedCode !== null && cell !== selectedCode) ||
                (crossRow !== null && crossRow !== rowIndex) ||
                (crossCol !== null && crossCol !== colIndex);
              return (
                <Pressable
                  key={`${label}-${colIndex}`}
                  accessibilityRole="button"
                  accessibilityLabel={`${label} contra ${HEADER[colIndex]}: ${ACTION_TEXT[cell]}`}
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => {
                    setSelected({ row: rowIndex, col: colIndex });
                    onCellPress?.({ tab, row: label, col: HEADER[colIndex]!, code: cell });
                  }}
                  style={[
                    styles.cell,
                    compact && styles.cellCompact,
                    { backgroundColor: c.bg, opacity: dimmed ? 0.3 : 1 },
                    (isSelected || isTarget) && styles.cellMarked,
                  ]}
                >
                  <Text style={[styles.cellText, compact && styles.cellTextCompact, { color: c.fg }]}>{cell}</Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {selected && selectedCodeNow && (
        <Text style={styles.detail} accessibilityLiveRegion="polite">
          {rows[selected.row]![0]} ({tab.toLowerCase()}) contra {HEADER[selected.col]}: {ACTION_TEXT[selectedCodeNow]}
        </Text>
      )}

      <View style={styles.legend}>
        {LEGEND[tab].map((code) => {
          const c = CELL_COLORS[code]!;
          const active = selectedCode === code;
          return (
            <Pressable
              key={code}
              accessibilityRole="button"
              accessibilityLabel={`Resaltar ${ACTION_TEXT[code]}`}
              accessibilityState={{ selected: active }}
              onPress={() => setSelectedCode(active ? null : code)}
              style={[styles.chip, { backgroundColor: c.bg }, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, { color: c.fg }]}>
                {code} {ACTION_TEXT[code]}
              </Text>
            </Pressable>
          );
        })}
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: 16 },
  compactGap: { gap: 12 },
  segments: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  segment: { flex: 1, minHeight: 44, justifyContent: 'center', borderRadius: 8, alignItems: 'center' },
  segmentActive: { backgroundColor: colors.raised },
  segmentText: { color: colors.textSecondary, fontFamily: fonts.semibold, fontSize: 15 },
  segmentTextActive: { color: colors.text },
  table: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 12,
    gap: 4,
  },
  headRow: { flexDirection: 'row', alignItems: 'center', paddingBottom: 4 },
  headCell: { textAlign: 'center', color: colors.textSecondary, fontFamily: fonts.semibold, fontSize: 13 },
  headCellFlex: { flex: 1, borderRadius: 6, paddingVertical: 4 },
  crossActive: { backgroundColor: colors.raised },
  crossText: { color: colors.accent },
  row: { flexDirection: 'row', alignItems: 'stretch', gap: 4 },
  rowHead: { width: 60, flex: 0, justifyContent: 'center', borderRadius: 6, paddingRight: 8 },
  rowHeadLabel: {
    color: colors.textSecondary,
    fontFamily: fonts.semibold,
    fontSize: 11,
    textAlign: 'right',
  },
  cell: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  cellCompact: { height: 40 },
  cellMarked: { borderWidth: 2, borderColor: colors.text },
  cellText: { fontFamily: fonts.semibold, fontSize: 13 },
  cellTextCompact: { fontSize: 11 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 12 },
  chipActive: { borderWidth: 2, borderColor: colors.text },
  chipText: { fontFamily: fonts.semibold, fontSize: 14 },
  detail: { color: colors.text, fontFamily: fonts.semibold, fontSize: 15, textAlign: 'center' },
});
