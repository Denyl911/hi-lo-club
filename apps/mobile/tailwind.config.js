/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        night: '#060F2B',
        raised: '#18265A',
        felt: '#0B5C47',
        gold: '#F5B921',
        goldSoft: '#F2D49A',
        cream: '#FAF6EE',
        muted: '#A8B2E0',
        good: '#5EEAD4',
        bad: '#C8102E',
      },
    },
  },
  plugins: [],
};