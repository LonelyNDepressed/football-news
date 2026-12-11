/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        pitch: {
          50: '#eefbf3',
          100: '#d6f5e3',
          200: '#aeebc9',
          300: '#79daa8',
          400: '#45c285',
          500: '#22a66b',
          600: '#158555',
          700: '#126a46',
          800: '#12543a',
          900: '#114531',
          950: '#06271b',
        },
        ink: {
          50: '#f4f6f8',
          100: '#e3e8ed',
          200: '#c3ccd6',
          300: '#99a6b5',
          400: '#71818f',
          500: '#546274',
          600: '#414c5e',
          700: '#333c4c',
          800: '#1f2630',
          900: '#141921',
          950: '#0a0d12',
        },
      },
      fontFamily: {
        display: ['"Archivo Black"', '"Arial Black"', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
