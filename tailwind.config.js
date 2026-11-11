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
          bg: '#080808',
          surface: '#111113',
          card: '#151517',
          'card-hover': '#1a1a1d',
          card2: '#1a1a1c',
          border: '#222226',
          'border-light': '#2d2d32',
          green: '#20D76B',
          'green-light': '#34e27f',
          'green-glow': 'rgba(32, 215, 107, 0.16)',
          'green-glow-strong': 'rgba(32, 215, 107, 0.35)',
          muted: '#8E8E93',
          subtext: '#636366',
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
        'glow-green': '0 0 20px -3px rgba(32, 215, 107, 0.3)',
        'inner-glow': 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.08)',
      }
    },
  },
  plugins: [],
}
