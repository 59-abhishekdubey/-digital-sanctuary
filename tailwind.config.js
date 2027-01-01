/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        sanctuary: {
          bg: 'rgb(var(--bg) / <alpha-value>)',
          surface: 'rgb(var(--surface) / <alpha-value>)',
          elevated: 'rgb(var(--surface-elevated) / <alpha-value>)',
          border: 'rgb(var(--border) / <alpha-value>)',
          text: 'rgb(var(--text) / <alpha-value>)',
          muted: 'rgb(var(--text-muted) / <alpha-value>)',
          accent: 'rgb(var(--accent) / <alpha-value>)',
          'accent-soft': 'rgb(var(--accent-soft) / <alpha-value>)',
          'accent-text': 'rgb(var(--accent-text) / <alpha-value>)',
          calm: 'rgb(var(--calm) / <alpha-value>)',
          warm: 'rgb(var(--warm) / <alpha-value>)',
          crisis: 'rgb(var(--crisis) / <alpha-value>)',
          'crisis-text': 'rgb(var(--crisis-text) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: [
          'Iowan Old Style',
          'Palatino Linotype',
          'Book Antiqua',
          'Palatino',
          'Georgia',
          'ui-serif',
          'serif',
        ],
        sans: [
          'Avenir Next',
          'Segoe UI',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Helvetica Neue',
          'sans-serif',
        ],
        serif: [
          'Iowan Old Style',
          'Georgia',
          'Cambria',
          'Times New Roman',
          'serif',
        ],
      },
      boxShadow: {
        tactile:
          '0 14px 34px -18px rgba(15, 28, 25, 0.24), 0 2px 6px -2px rgba(15, 28, 25, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
        'tactile-dark':
          '0 18px 40px -18px rgba(0, 0, 0, 0.62), 0 4px 12px -4px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.09)',
        dock:
          '0 16px 40px -12px rgba(10, 20, 18, 0.28), 0 0 0 1px rgba(255, 255, 255, 0.14)',
        'dock-dark':
          '0 18px 46px -12px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        well: 'inset 0 2px 8px rgba(15, 28, 25, 0.06)',
        'well-dark': 'inset 0 2px 10px rgba(0, 0, 0, 0.32)',
        soft: '0 10px 28px -14px rgba(15, 28, 25, 0.16)',
        'soft-dark': '0 14px 34px -14px rgba(0, 0, 0, 0.48)',
      },
    },
  },
  plugins: [],
};
