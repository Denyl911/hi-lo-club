import { Text, View, StyleSheet } from 'react-native';
import { colors, fonts } from '../theme';
import { splitBold } from '../theory';
import type { TheorySegment } from '../theory';

/**
 * Dentro de un destacado, los valores con signo llevan su color
 * (+1 menta, −1 salmón). Solo cuentan tras un espacio o al inicio, para
 * no colorear el guion de los rangos («2-6»).
 */
function BoldChunk({ text }: { text: string }) {
  const parts: Array<{ text: string; signed?: '+' | '−' }> = [];
  const re = /(\+\d+|−\d+)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    if (match.index > 0 && text[match.index - 1] !== ' ') continue;
    if (match.index > last) parts.push({ text: text.slice(last, match.index) });
    parts.push({ text: match[0], signed: match[0][0] as '+' | '−' });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return (
    <Text style={styles.bold}>
      {parts.map((part, i) =>
        part.signed ? (
          <Text key={i} style={{ color: part.signed === '+' ? colors.positive : colors.negativeSoft }}>
            {part.text}
          </Text>
        ) : (
          <Text key={i}>{part.text}</Text>
        ),
      )}
    </Text>
  );
}

function Segments({ segments }: { segments: TheorySegment[] }) {
  return (
    <>
      {segments.map((segment, i) =>
        segment.bold ? <BoldChunk key={i} text={segment.text} /> : <Text key={i}>{segment.text}</Text>,
      )}
    </>
  );
}

/** Línea «etiqueta | valor»: fila de tabla con el valor coloreado por signo. */
function TheoryRow({ line }: { line: string }) {
  const [label, value] = line.split('|').map((part) => part.trim());
  const signed = value?.startsWith('+') ? '+' : value?.startsWith('−') ? '−' : null;
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>
        <Segments segments={splitBold(label ?? '')} />
      </Text>
      <Text
        style={[
          styles.rowValue,
          signed === '+' && styles.valuePos,
          signed === '−' && styles.valueNeg,
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

export function TheoryText({ text }: { text: string }) {
  const lines = text.split('\n').filter((line) => line.trim().length > 0);
  return (
    <View style={styles.block}>
      {lines.map((line, i) =>
        line.includes('|') ? (
          <TheoryRow key={i} line={line} />
        ) : (
          <Text key={i} style={styles.body}>
            <Segments segments={splitBold(line)} />
          </Text>
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: 8 },
  body: {
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 27,
    color: colors.text,
    textAlign: 'left',
  },
  bold: {
    fontFamily: fonts.semibold,
    color: colors.cardFace,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingVertical: 8,
  },
  rowLabel: {
    fontFamily: fonts.semibold,
    fontSize: 18,
    lineHeight: 27,
    color: colors.text,
  },
  rowValue: {
    fontFamily: fonts.semibold,
    fontSize: 22,
    color: colors.text,
  },
  valuePos: { color: colors.positive },
  valueNeg: { color: colors.negativeSoft },
});
