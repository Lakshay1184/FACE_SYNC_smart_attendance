/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#000000',
        foreground: '#ffffff',
        primary: {
          DEFAULT: '#00d2ff', // Neon Blue from reference
          hover: '#00b8e6',
          foreground: '#ffffff',
        },
        secondary: {
          DEFAULT: '#ffb800',
          foreground: '#000000',
        },
        sidebar: 'rgba(0,0,0,0.8)',
        card: {
          DEFAULT: 'rgba(10,10,10,0.6)',
          foreground: '#ffffff',
        },
        muted: {
          DEFAULT: '#636681',
          foreground: '#a0a3bd',
        },
        accent: {
          DEFAULT: '#00d2ff',
          foreground: '#ffffff',
        },
        destructive: {
          DEFAULT: '#ef4444',
          foreground: '#fafafa',
        },
        border: 'rgba(255,255,255,0.1)',
        chart: {
          blue: '#00d2ff',
          amber: '#ffb800',
          purple: '#9d7cfa',
          cyan: '#36c6dd',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.03)',
        'card': '0 10px 40px -10px rgba(0,0,0,0.05)',
      }
    },
  },
  plugins: [],
}
