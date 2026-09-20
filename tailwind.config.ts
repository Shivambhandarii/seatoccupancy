import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#0B2A6B',
        brand: '#0A5BD8',
        mist: '#EEF3FB',
        ink: '#5C6F91',
      },
      boxShadow: {
        card: '0 6px 24px -8px rgba(11,42,107,0.18)',
        cta: '0 10px 22px -8px rgba(10,91,216,0.6)',
      },
    },
  },
  plugins: [],
};
export default config;
