/** @type {import('tailwindcss').Config} */
// Espejo de src/theme.ts (shortcut: duplicado porque la config es CJS y el tema TS; unificar al tocarlo).
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg: '#0B0D14',
        surface: '#11141C',
        raised: '#1A1E28',
        text: '#EEF0F5',
        textSecondary: '#A3A9B8',
        textMuted: '#7A8296',
        accent: '#F5B921',
        felt: '#0B5C47',
        cardFace: '#FAF6EE',
        positive: '#4CC38A',
        negative: '#E5484D',
      },
    },
  },
  plugins: [],
};
