import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#031719',
        jade: '#23d6c7',
        gold: '#f6c873',
        copper: '#9b7043',
      },
      boxShadow: {
        glow: '0 0 28px rgba(35, 214, 199, 0.18)',
      },
      fontFamily: {
        display: ['STKaiti', 'KaiTi', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
