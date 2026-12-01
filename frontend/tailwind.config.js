/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1a1a1a',
        peach: '#FFE0C2',
        sun: '#FFE380',
        tangerine: '#FF9A3C',
        mint: '#A8E6A3',
        lilac: '#C9BBFF',
        cream: '#FFF8EC',
        brown: '#7a5c45',
        berry: '#FF8A8A',
      },
      fontFamily: {
        display: ['Fredoka', 'ui-rounded', 'system-ui', 'sans-serif'],
        sans: ['Nunito', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        pop: '6px 6px 0 #1a1a1a',
        popsm: '3px 3px 0 #1a1a1a',
      },
    },
  },
  plugins: [],
};
