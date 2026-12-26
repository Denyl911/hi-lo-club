import { useState } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { CardView } from '../src/components/Card';
import { Button } from '../src/components/ui/Button';
import { Felt } from '../src/components/ui';
import { useProgress } from '../src/store';
import { colors, fonts } from '../src/theme';

interface Slide {
  icon: keyof typeof Feather.glyphMap;
  eyebrow: string;
  title: string;
  body: string;
}

const SLIDES: Slide[] = [
  {
    icon: 'clock',
    eyebrow: 'Hoy',
    title: 'Tu sesión diaria',
    body: 'Tres minutos al día: tu racha, tu XP y la meta de hoy.',
  },
  {
    icon: 'flag',
    eyebrow: 'Camino',
    title: 'La ruta paso a paso',
    body: 'Antes de empezar, El conteo y Estrategia. Cada nodo desbloquea el siguiente.',
  },
  {
    icon: 'zap',
    eyebrow: 'Práctica',
    title: 'Tu punto débil, primero',
    body: 'Empieza por el drill que peor dominas y repasa las jugadas pendientes.',
  },
  {
    icon: 'book-open',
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
              <Feather name={slide!.icon} size={40} color={colors.cardFace} />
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
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16, gap: 16 },
  panel: { gap: 24 },
  fan: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  middle: { marginHorizontal: -20, zIndex: 1 },
  glyphCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  eyebrow: { color: colors.cardFace, fontFamily: fonts.semibold, fontSize: 14, textAlign: 'center' },
  title: {
    color: colors.cardFace,
    fontFamily: fonts.semibold,
    fontSize: 32,
    textAlign: 'center',
    lineHeight: 40,
  },
  sub: { color: colors.cardFace, fontFamily: fonts.body, fontSize: 17, textAlign: 'center', lineHeight: 26 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.raised },
  dotActive: { backgroundColor: colors.accent, width: 24 },
  link: { alignItems: 'center', justifyContent: 'center', minHeight: 44 },
  linkText: { color: colors.textSecondary, fontFamily: fonts.body, fontSize: 15 },
});
