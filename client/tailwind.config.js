/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#F0F5F2',
          100: '#DCE8E2',
          200: '#B9D1C5',
          300: '#8FB4A2',
          400: '#5F937C',
          500: '#3D755D',
          600: '#2C5E4A',
          700: '#224C3C',
          800: '#183D32', // Primary brand forest green
          900: '#102B23',
          950: '#091A15',
        },
        cream: {
          50: '#FFFFFF',
          100: '#FDFDFC',
          200: '#FAF9F5',
          300: '#F8F7F2', // Primary warm cream background
          400: '#EFECE2',
          500: '#E5E1D2',
          600: '#C9C4B2',
          700: '#A49F8E',
          800: '#757163',
          900: '#4D4A41',
        },
        sage: {
          50: '#F5F7F3',
          100: '#E8EDE5',
          200: '#D2DCB6', // Soft sage accent
          300: '#BDCB9C',
          400: '#9FB17C',
          500: '#8F9E8B',
          600: '#6C7E68',
          700: '#536250',
          800: '#3C473A',
          900: '#282F27',
        },
        terracotta: {
          50: '#FBF5F3',
          100: '#F7E9E5',
          200: '#F0D1C8',
          300: '#E5B1A2',
          400: '#D96B43', // Terracotta accent
          500: '#C3562F',
          600: '#A94320',
          700: '#863216',
          800: '#642511',
          900: '#43190C',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'serif'],
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(24, 61, 50, 0.05), 0 1px 2px -1px rgba(24, 61, 50, 0.05)',
        'card': '0 4px 20px -2px rgba(24, 61, 50, 0.06), 0 2px 6px -1px rgba(24, 61, 50, 0.04)',
        'elevated': '0 12px 32px -4px rgba(24, 61, 50, 0.12), 0 4px 12px -2px rgba(24, 61, 50, 0.06)',
      }
    },
  },
  plugins: [],
}
