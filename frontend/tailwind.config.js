/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e'
        },
        clinic: {
          50: '#f4fbff',
          100: '#e3f5ff',
          200: '#bae6fd',
          500: '#38bdf8',
          700: '#0369a1'
        },
        ink: '#0f172a',
        mint: '#0891b2'
      },
      boxShadow: {
        panel: '0 16px 44px rgba(15, 23, 42, 0.12)'
      }
    }
  },
  plugins: []
};