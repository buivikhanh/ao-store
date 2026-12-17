/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // PhongVu.vn inspired - Blue & Orange theme
        primary: '#1e3a8a',      // Deep Blue - Main brand color
        'primary-dark': '#1e40af', // Darker blue
        'primary-light': '#3b82f6', // Bright blue
        secondary: '#ea580c',    // Orange - Accent/Promotions
        'secondary-dark': '#c2410c',
        'secondary-light': '#fed7aa',
        brand: '#1a3fd6',
        'brand-dark': '#1230a8',
        'brand-light': '#eaf0ff',
        flash: '#f58220',
        success: '#10b981',
        danger: '#ef4444',
        warning: '#f59e0b',
        info: '#0ea5e9',
      },
      spacing: {
        128: '32rem',
        144: '36rem',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      fontSize: {
        'xs': '0.75rem',
        'sm': '0.875rem',
        'base': '1rem',
        'lg': '1.125rem',
        'xl': '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
      },
      fontFamily: {
        sans: ['Segoe UI', 'system-ui', 'sans-serif'],
        display: ['Segoe UI', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgb(0 0 0 / 0.1)',
        'card-hover': '0 10px 15px -3px rgb(0 0 0 / 0.1)',
        'banner': '0 4px 6px -1px rgb(0 0 0 / 0.1)',
      },
    },
  },
  plugins: [],
};
