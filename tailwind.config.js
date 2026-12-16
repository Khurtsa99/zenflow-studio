/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Golos Text"', 'system-ui', 'sans-serif'],
        display: ['Lora', 'Georgia', 'serif'],
      },
      colors: {
        mist: '#FAFBFC',
        ink: {
          50: '#F5F7FA', 100: '#E9EDF2', 200: '#D9DFE7', 300: '#B7C0CC', 400: '#8A95A5',
          500: '#667285', 600: '#4A5568', 700: '#364152', 800: '#232D3B', 900: '#131A24',
        },
        tenger: {
          50: '#F1F5F9', 100: '#E4EBF3', 200: '#CCD8E6', 300: '#9FB3CB', 400: '#6F8AAA',
          500: '#4A6685', 600: '#2B3F5C', 700: '#1F3049', 800: '#16233A', 900: '#0E182A',
        },
        saffron: { DEFAULT: '#E09F3E', soft: '#FBEFD9', deep: '#7A4F00' },
      },
      borderRadius: { '4xl': '1.5rem' },
      boxShadow: { soft: '0 1px 2px rgba(40,34,20,.04), 0 8px 24px rgba(40,34,20,.06)', lift: '0 24px 60px rgba(40,34,20,.13)' },
    },
  },
  plugins: [],
}
