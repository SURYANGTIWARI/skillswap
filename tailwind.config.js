/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Fraunces"', '"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        vellum: {
          bg: '#F7F5F0',
          card: '#FDFCF9',
          border: '#DCD7CC',
          ink: '#18181B',
          muted: '#57534E',
          verdigris: '#0B5D51',
          brass: '#B45309',
        },
        horology: {
          bg: '#111315',
          card: '#191C1F',
          border: '#2A2E33',
          ivory: '#F4F1EA',
          muted: '#9CA3AF',
          jade: '#2DD4BF',
          gold: '#F59E0B',
        },
      },
      animation: {
        'spin-slow': 'spin 48s linear infinite',
        'spin-reverse-slow': 'spin-reverse 36s linear infinite',
      },
      keyframes: {
        'spin-reverse': {
          from: { transform: 'rotate(360deg)' },
          to: { transform: 'rotate(0deg)' },
        },
      },
    },
  },
  plugins: [],
};
