/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        fintech: {
          bg: '#000000',
          surface: '#171815',
          card: '#10110E',
          'card-hover': '#171815',
          card2: '#171815',
          border: '#242424',
          'border-light': '#242424',
          green: '#FFFFFF',
          'green-light': '#FFFFFF',
          'green-glow': 'rgba(255, 255, 255, 0.12)',
          'green-glow-strong': 'rgba(255, 255, 255, 0.25)',
          muted: '#858585',
          subtext: '#858585',
          danger: '#FF453A',
          warning: '#FF9F0A',
          blue: '#0A84FF',
          purple: '#BF5AF2'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '18px',
        '3xl': '24px',
        '4xl': '32px',
      },
      boxShadow: {
        'card': '0 10px 30px -10px rgba(0, 0, 0, 0.7)',
        'glow-green': '0 0 20px -3px rgba(255, 255, 255, 0.14)',
        'inner-glow': 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.08)',
      }
    },
  },
  plugins: [],
}
