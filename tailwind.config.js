/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      },
      colors: {
        primary: {
          DEFAULT: '#6366f1',
          light: '#eef2ff',
          dark: '#4f46e5',
        },
        income: {
          DEFAULT: '#10b981',
          light: '#ecfdf5',
        },
        expense: {
          DEFAULT: '#ef4444',
          light: '#fef2f2',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease',
        'scale-in': 'scaleIn 0.15s ease',
        'row-enter': 'rowFadeIn 0.2s ease',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.95) translateY(-8px)' },
          to: { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        rowFadeIn: {
          from: { opacity: '0', transform: 'translateY(-4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 24px rgba(0,0,0,0.10)',
        modal: '0 20px 60px rgba(0,0,0,0.25)',
      },
    },
  },
  plugins: [],
};