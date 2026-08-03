/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Zalo primary palette
        zalo: {
          blue:        '#0068FF',
          'blue-dark': '#0055CC',
          'blue-dim':  'rgba(0,104,255,0.12)',
          navy:        '#2F398E',
        },
        // Sidebar (Zalo dark theme)
        sidebar: {
          DEFAULT: '#19191a',
          hover:   '#243447',
          border:  '#33485c',
          text:    '#bfc6cc',
          muted:   '#4d6070',
          active:  'rgba(0,104,255,0.15)',
        },
        // Content area
        surface: {
          DEFAULT: '#ffffff',
          page:    '#F4F6F8',
          hover:   '#F8F9FB',
        },
        // Borders
        edge: {
          DEFAULT: '#E0E4EB',
          strong:  '#C8CDD5',
        },
      },
      borderRadius: {
        DEFAULT: '0px',
        sm:      '2px',
        md:      '4px',
      },
    },
  },
  plugins: [],
}
