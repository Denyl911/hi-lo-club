import { useState } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CardView } from '../src/components/Card';
import { Button } from '../src/components/ui/Button';
import { Felt } from '../src/components/ui';
import { useProgress } from '../src/store';
import { colors } from '../src/theme';

interface Slide {
  glyph: string;
  eyebrow: string;
  title: string;
  body: string;
}

const SLIDES: Slide[] = [
  {
    glyph: '3 min',
    eyebrow: 'Hoy',
    title: 'Tu sesión diaria',
    body: 'Tres minutos al día: tu racha, tu XP y la meta de hoy.',
  },
  {
    glyph: '1→4',
    eyebrow: 'Camino',
    title: 'La ruta paso a paso',
    body: 'Antes de empezar, El conteo y Estrategia. Cada nodo desbloquea el siguiente.',
  },
  {
    glyph: '±1',
    eyebrow: 'Práctica',
    title: 'Drills a tu medida',
    body: 'Entrena tu punto débil y repasa solo las jugadas que ya toca repetir.',
  },
  {
    glyph: 'H·S·D',
    eyebrow: 'Guía',
    title: 'Las tablas, siempre a mano',
    body: 'Toca cualquier celda de la Guía para ver la jugada recomendada.',
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const loaded = useProgress((s) => s.loaded);
  const onboarded = useProgress((s) => s.onboarded);
  const [step, setStep] = useState(0);
  const insets = useSafeAreaInsets();
  if (loaded && onboarded) return <Redirect href="/(tabs)" />;

  const slide = SLIDES[step - 1];
  const isWelcome = step === 0;
  const isLast = step === SLIDES.length;

  const finish = () => router.push('/goal');
  const next = () => (isLast ? finish() : setStep(step + 1));

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
      <Felt style={styles.panel}>
        {isWelcome ? (
          <>
            <View style={styles.fan}>
              <CardView rank="2" suit="clubs" size={118} rotate={-13} />
              <View style={styles.middle}>
                <CardView rank="A" suit="spades" size={118} />
              </View>
              <CardView rank="K" suit="hearts" size={118} rotate={13} />
            </View>
            <Text style={styles.title}>Aprende a contar cartas</Text>
            <Text style={styles.sub}>Sesiones de 3 a 5 minutos. Sin dinero real.</Text>
          </>
        ) : (
          <>
            <View style={styles.glyphCircle}>
              <Text style={styles.glyph}>{slide!.glyph}</Text>
            </View>
            <Text style={styles.eyebrow}>{slide!.eyebrow}</Text>
            <Text style={styles.title}>{slide!.title}</Text>
            <Text style={styles.sub}>{slide!.body}</Text>
          </>
        )}
      </Felt>

      <View style={styles.dots}>
        {Array.from({ length: SLIDES.length + 1 }, (_, i) => (
          <View key={i} style={[styles.dot, i === step && styles.dotActive]} />
        ))}
      </View>

      <Button label={isWelcome ? 'Empezar' : isLast ? 'Elegir mi meta' : 'Siguiente'} onPress={next} />
      {!isWelcome && (
        <Pressable accessibilityRole="button" accessibilityLabel="Omitir el tour" onPress={finish} style={styles.link}>
          <Text style={styles.linkText}>Omitir</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night, padding: 16, gap: 16 },
  panel: { gap: 28 },
  fan: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginLeft: -14 },
  middle: { marginHorizontal: -24, zIndex: 1 },
  glyphCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  glyph: { color: colors.night, fontSize: 34, fontWeight: '900' },
  eyebrow: { color: colors.gold, fontSize: 14, fontWeight: '800', letterSpacing: 2, textAlign: 'center', textTransform: 'uppercase' },
  title: { color: colors.cream, fontSize: 34, fontWeight: '800', textAlign: 'center', lineHeight: 40 },
  sub: { color: colors.cream, fontSize: 18, textAlign: 'center', lineHeight: 26 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.nightRaised },
  dotActive: { backgroundColor: colors.gold, width: 26 },
  link: { alignItems: 'center', paddingVertical: 6 },
  linkText: { color: colors.muted, fontSize: 16 },
});
