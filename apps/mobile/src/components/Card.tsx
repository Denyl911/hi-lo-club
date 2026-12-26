import { View, Text, StyleSheet } from 'react-native';
import type { Rank, Suit } from '@bcg/engine';
import { colors, fonts } from '../theme';

const SUIT_GLYPHS: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

const RED_SUITS: readonly Suit[] = ['hearts', 'diamonds'];

/** Striped card back (navy dorso) used for hidden/locked cards. */
export function CardBack({ width = 68, height }: { width?: number; height?: number }) {
  const h = height ?? width * 1.42;
  return (
    <View
      accessibilityLabel="Carta tapada"
      style={[
        styles.back,
        { width, height: h, borderRadius: Math.max(8, width * 0.12), borderWidth: Math.max(2, width * 0.045) },
      ]}
    >
      <View style={styles.stripes}>
        {Array.from({ length: 9 }, (_, i) => (
          <View key={i} style={[styles.stripe, { height: h * 1.6, width: Math.max(3, width * 0.09) }]} />
        ))}
      </View>
    </View>
  );
}

interface CardViewProps {
  rank: Rank;
  suit: Suit;
  size?: number;
  hidden?: boolean;
  rotate?: number;
  testID?: string;
}

export function CardView({ rank, suit, size = 96, hidden = false, rotate = 0, testID }: CardViewProps) {
  if (hidden) {
    return (
      <View testID={testID} style={rotate ? { transform: [{ rotate: `${rotate}deg` }] } : undefined}>
        <CardBack width={size} />
      </View>
    );
  }

  const color = RED_SUITS.includes(suit) ? colors.redSuit : colors.ink;
  return (
    <View
      testID={testID}
      style={[
        styles.card,
        { width: size, height: size * 1.42, borderRadius: Math.max(10, size * 0.13) },
        rotate ? { transform: [{ rotate: `${rotate}deg` }] } : undefined,
      ]}
      accessibilityLabel={`Carta ${rank}`}
    >
      <Text style={[styles.rank, { fontSize: size * 0.24, color }]}>{rank}</Text>
      <Text style={{ fontSize: size * 0.56, color, lineHeight: size * 0.64 }}>{SUIT_GLYPHS[suit]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardFace,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  rank: {
    position: 'absolute',
    top: '6%',
    left: '9%',
    fontFamily: fonts.semibold,
    fontSize: 20,
  },
  back: {
    backgroundColor: colors.cardBack,
    borderColor: colors.cardFace,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  stripes: {
    flexDirection: 'row',
    gap: 8,
    transform: [{ rotate: '-38deg' }],
  },
  stripe: {
    backgroundColor: colors.cardBackStripe,
  },
});
