import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StrategyTable } from '../../src/components/StrategyTable';
import { colors, fonts } from '../../src/theme';

export default function GuideScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Guía</Text>
        <Text style={styles.hint}>Toca una celda para ver la jugada; toca la leyenda para resaltar todas las celdas con esa jugada.</Text>
        <StrategyTable />
        <Text style={styles.note}>Para 4–8 mazos: S17 es que el crupier se planta con 17 suave y DAS, que puedes doblar tras dividir. Hay rendición tardía.</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 20, paddingBottom: 32, gap: 16 },
  title: { color: colors.text, fontFamily: fonts.semibold, fontSize: 28 },
  hint: { color: colors.textSecondary, fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  note: { color: colors.textMuted, fontFamily: fonts.body, fontSize: 13 },
});
