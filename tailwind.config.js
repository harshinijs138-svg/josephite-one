const c = (v) => `rgb(var(--${v}) / <alpha-value>)`
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { bg: c('bg'), surface: c('surface'), elevated: c('elevated'), ink: c('ink'), muted: c('muted'), line: 'rgb(var(--line) / 0.12)', accent: c('accent'), 'accent-soft': c('accent-soft') },
      fontFamily: {
        sans: ['"Inter Variable"', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans Variable"', '"Inter Variable"', 'system-ui', 'sans-serif'],
      },
      boxShadow: { soft: '0 1px 2px rgb(16 28 53 / 0.05), 0 4px 16px rgb(16 28 53 / 0.05)', lift: '0 8px 30px rgb(16 28 53 / 0.12)' },
    },
  },
  plugins: [],
}
