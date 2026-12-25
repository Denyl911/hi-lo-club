export const colors = {
  night: '#060F2B',
  nightRaised: '#18265A',
  raised: '#18265A',
  felt: '#0B5C47',
  feltBorder: 'rgba(214, 190, 110, 0.55)',
  gold: '#F5B921',
  goldDark: '#9A6B00',
  goldSoft: '#F2D49A',
  orange: '#FB923C',
  cream: '#FAF6EE',
  ink: '#16204A',
  redSuit: '#C8102E',
  muted: '#A8B2E0',
  mint: '#5EEAD4',
  good: '#5EEAD4',
  salmon: '#F49B8A',
  salmonBg: '#F8AFA3',
  bad: '#C8102E',
  line: 'rgba(247, 243, 232, 0.14)',
  hitCell: '#D8DEF3',
  standCell: '#F49B8A',
  renderCell: '#454B6E',
  splitCell: '#C9A8F7',
} as const;

export const fonts = {
  display: 'PlayfairDisplay_700Bold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_600SemiBold',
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
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const fmtSigned = (n: number): string =>
  n > 0 ? `+${n}` : n === 0 ? '0' : `${n}`;

export const fmtSeconds = (s: number): string =>
  `${s.toFixed(1).replace('.', ',')} s`;
