/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          '"Noto Sans Devanagari"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      colors: {
        meadow: {
          50: '#f3f8f3',
          100: '#e4f0e5',
          200: '#c8e2cb',
          300: '#9ecba4',
          400: '#6cad75',
          500: '#458f50',
          600: '#2f723b',
          700: '#255a2f',
          800: '#1e4727',
          900: '#193a21',
        },
        canvas: '#f5f7f3',
      },
      boxShadow: {
        glass: '0 8px 32px -12px rgba(20, 56, 28, 0.10), 0 1px 2px rgba(20, 56, 28, 0.04)',
        'glass-hover': '0 14px 40px -14px rgba(20, 56, 28, 0.16), 0 2px 6px rgba(20, 56, 28, 0.05)',
      },
    },
  },
  plugins: [],
};
