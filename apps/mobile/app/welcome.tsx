import { Alert, Pressable, Text, View, StyleSheet } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { CardView } from '../src/components/Card';
import { Button } from '../src/components/ui/Button';
import { Felt } from '../src/components/ui';
import { useProgress } from '../src/store';
import { colors } from '../src/theme';

export default function WelcomeScreen() {
  const router = useRouter();
  const loaded = useProgress((s) => s.loaded);
  const onboarded = useProgress((s) => s.onboarded);
  if (loaded && onboarded) return <Redirect href="/(tabs)" />;
  return (
    <View style={styles.screen}>
      <Felt style={styles.panel}>
        <View style={styles.fan}>
          <CardView rank="2" suit="clubs" size={118} rotate={-13} />
          <View style={styles.middle}>
            <CardView rank="A" suit="spades" size={118} />
          </View>
          <CardView rank="K" suit="hearts" size={118} rotate={13} />
        </View>
        <Text style={styles.title}>Aprende a contar cartas</Text>
        <Text style={styles.sub}>Sin dinero real.</Text>
      </Felt>
      <Button label="Tengo 18 o más" onPress={() => router.push('/goal')} />
      <Pressable
        accessibilityRole="button"
        onPress={() => Alert.alert('Solo para mayores', 'Esta app es solo para personas de 18 años o más.')}
        style={styles.link}
      >
        <Text style={styles.linkText}>Soy menor de 18</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night, padding: 16, gap: 16 },
  panel: { gap: 28 },
  fan: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginLeft: -14 },
  middle: { marginHorizontal: -24, zIndex: 1 },
  title: { color: colors.cream, fontSize: 36, fontWeight: '800', textAlign: 'center', lineHeight: 42 },
  sub: { color: colors.cream, fontSize: 18, textAlign: 'center' },
  link: { alignItems: 'center', paddingVertical: 6 },
  linkText: { color: colors.muted, fontSize: 16 },
});
