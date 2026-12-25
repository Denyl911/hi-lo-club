import { Text, StyleSheet } from 'react-native';
import { colors, fonts } from '../theme';
import { splitBold } from '../theory';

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
  if (parts.length === 0) return <Text style={styles.bold}>{text}</Text>;
  if (last < text.length) parts.push({ text: text.slice(last) });
  return (
    <Text style={styles.bold}>
      {parts.map((part, i) =>
        part.signed ? (
          <Text key={i} style={{ color: part.signed === '+' ? colors.mint : colors.salmon }}>
            {part.text}
          </Text>
        ) : (
          <Text key={i}>{part.text}</Text>
        ),
      )}
    </Text>
  );
}

export function TheoryText({ text }: { text: string }) {
  return (
    <Text style={styles.body}>
      {splitBold(text).map((segment, i) =>
        segment.bold ? (
          <BoldChunk key={i} text={segment.text} />
        ) : (
          <Text key={i}>{segment.text}</Text>
        ),
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  body: {
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 27,
    color: colors.cream,
    textAlign: 'left',
  },
  bold: {
    fontFamily: fonts.bodyMedium,
    color: colors.gold,
  },
});
