/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          50: '#f6f8fb',
          100: '#eef2f7',
          200: '#dde6ef',
          300: '#c2d0df',
          400: '#94a8c0',
          500: '#637797',
          600: '#46597a',
          700: '#333f5b',
          800: '#1f2740',
          900: '#0f1426',
          950: '#070b18',
        },
        brand: {
          50: '#e9fbff',
          100: '#cff3ff',
          200: '#a3e8ff',
          300: '#67d8ff',
          400: '#2bc1f4',
          500: '#06a6d8',
          600: '#0283b0',
          700: '#056a8e',
          800: '#0a5775',
          900: '#0d4862',
        },
        accent: {
          400: '#f6b73c',
          500: '#eaa017',
          600: '#c77f0c',
        },
        success: {
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
        },
        danger: {
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(7,11,24,0.04), 0 8px 24px -12px rgba(7,11,24,0.12)',
        glow: '0 0 0 1px rgba(6,166,216,0.25), 0 8px 30px -10px rgba(6,166,216,0.45)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'shimmer': {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out both',
        'pop-in': 'pop-in 0.25s ease-out both',
      },
    },
  },
  plugins: [],
};
