import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { StrategyTable } from '../../src/components/StrategyTable';
import { colors } from '../../src/theme';

export default function GuideScreen() {
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Guía</Text>
        <Text style={styles.hint}>Toca una celda para ver la jugada; toca la leyenda para resaltar un tipo de jugada.</Text>
        <StrategyTable />
        <Text style={styles.note}>4–8 mazos, S17, DAS, rendición tardía</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night },
  content: { padding: 20, paddingTop: 56, paddingBottom: 32, gap: 16 },
  title: { color: colors.cream, fontSize: 34, fontWeight: '800' },
  hint: { color: colors.muted, fontSize: 16, lineHeight: 22 },
  note: { color: colors.muted, fontSize: 15 },
});
