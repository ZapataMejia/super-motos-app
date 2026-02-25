/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        brand: {
          red: '#B91C3C',
          redDark: '#9f1239',
          redLight: '#e11d48',
          black: '#0f172a',
          gray: '#475569',
          grayLight: '#64748b',
          white: '#ffffff',
          cream: '#f8fafc',
          border: '#e2e8f0',
          surface: '#f1f5f9',
        },
        soft: {
          cream: '#f8fafc',
          sand: '#f1f5f9',
          stone: '#e2e8f0',
          sage: '#B91C3C',
          sageLight: '#e11d48',
          sageDark: '#9f1239',
          mist: '#94a3b8',
          slate: '#475569',
          ink: '#0f172a',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display': ['2rem', { lineHeight: '2.5rem', letterSpacing: '-0.02em' }],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(15 23 42 / 0.04), 0 1px 2px -1px rgb(15 23 42 / 0.04)',
        cardHover: '0 10px 25px -5px rgb(15 23 42 / 0.06), 0 4px 6px -4px rgb(15 23 42 / 0.04)',
        header: '0 1px 0 0 rgb(255 255 255 / 0.06)',
        'inner-sm': 'inset 0 1px 2px 0 rgb(15 23 42 / 0.03)',
      },
      borderRadius: {
        card: '0.75rem',
        input: '0.5rem',
        pill: '9999px',
      },
    },
  },
  plugins: [],
};
