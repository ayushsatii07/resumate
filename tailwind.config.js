/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Public Sans', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"DM Serif Display"', 'Georgia', 'Cambria', 'serif'],
        script: ['Satisfy', '"Brush Script MT"', 'cursive'],
      },
      colors: {
        // Warm neutral scale. The app uses a light "paper" theme:
        // 900/950 are page backgrounds, 800 is a white surface, 100 is ink text.
        gray: {
          50: '#faf9f6',
          100: '#1c1b18',
          200: '#33312c',
          300: '#47443d',
          400: '#5f5b53',
          500: '#6b665c',
          600: '#c9c5ba',
          700: '#e4e1d8',
          800: '#ffffff',
          900: '#f5f4f0',
          950: '#ebe9e2',
        },
        // Calm deep-teal accent palette.
        brand: {
          50: '#f0f6f4',
          100: '#d9ece6',
          200: '#1f5e50',
          300: '#26735f',
          400: '#26735f',
          500: '#1f6f5c',
          600: '#185a4a',
          700: '#134637',
          800: '#0f352a',
          900: '#0b281f',
          950: '#071b14',
        },
        // Stronger status colors for readability on light backgrounds.
        red: {
          300: '#991b1b',
          400: '#b91c1c',
          500: '#dc2626',
          600: '#b91c1c',
          700: '#991b1b',
        },
        green: {
          300: '#166534',
          400: '#15803d',
          500: '#16a34a',
          600: '#15803d',
        },
        yellow: {
          300: '#854d0e',
          400: '#a16207',
          500: '#d97706',
          600: '#b45309',
        },
        sky: {
          400: '#0369a1',
          500: '#0284c7',
        },
      },
    },
  },
  plugins: [],
};
