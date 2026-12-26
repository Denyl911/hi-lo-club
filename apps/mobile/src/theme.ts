// Chrome neutro tinta; el color vive en los momentos (fieltro, cartas, tabla).
// Verde = cuenta positiva, salmón = negativa: solo como semántica junto a la carta.
export const colors = {
  bg: '#0B0D14',
  bgDeep: '#07080D',
  surface: '#11141C',
  raised: '#1A1E28',
  line: 'rgba(238, 240, 245, 0.08)',
  text: '#EEF0F5',
  textSecondary: '#A3A9B8',
  textMuted: '#7A8296',
  accent: '#F5B921',
  accentInk: '#0B0D14',
  felt: '#0B5C47',
  feltBorder: 'rgba(250, 246, 238, 0.22)',
  cardFace: '#FAF6EE',
  ink: '#11141C',
  redSuit: '#C8102E',
  cardBack: '#1E2A5A',
  cardBackStripe: '#3D4E8F',
  positive: '#4CC38A',
  negative: '#E5484D',
  negativeSoft: '#F0A090',
  // Celdas de la tabla de estrategia: cada color es una jugada (tonos bajados).
  hitCell: '#8FA3C7',
  standCell: '#D98C7A',
  doubleCell: '#E3B341',
  splitCell: '#A78BCA',
  surrenderCell: '#3A4152',
} as const;

export const fonts = {
  display: 'PlayfairDisplay_700Bold',
  body: 'Inter_400Regular',
  semibold: 'Inter_600SemiBold',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  chip: 8,
  control: 10,
  card: 16,
  panel: 20,
} as const;

export const fmtSigned = (n: number): string =>
  n > 0 ? `+${n}` : n === 0 ? '0' : `${n}`;

export const fmtSeconds = (s: number): string =>
  `${s.toFixed(1).replace('.', ',')} s`;
