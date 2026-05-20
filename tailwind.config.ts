import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef6ff',
          100: '#d9eaff',
          500: '#1e6ee8',
          600: '#1559c9',
          700: '#0f47a3',
          900: '#0a2d6b',
        },
        ink: {
          DEFAULT: '#0b1220',
          muted: '#475467',
        },
        surface: {
          DEFAULT: '#ffffff',
          subtle: '#f7f9fc',
          line: '#e5e9f0',
        },
        danger: '#b42318',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        arabic: ['var(--font-arabic)', 'system-ui', 'sans-serif'],
      },
      container: {
        center: true,
        padding: '1rem',
        screens: {
          sm: '640px',
          md: '768px',
          lg: '1024px',
          xl: '1200px',
        },
      },
    },
  },
  plugins: [],
};

export default config;
