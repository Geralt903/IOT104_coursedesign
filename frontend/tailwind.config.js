/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-mint': '#a7f3d0', // Mint green for comfortable
        'brand-peach': '#fbcfe8', // Peach for hot
        'brand-ice': '#bfdbfe',   // Ice blue for cold
        'brand-bg': '#f8fafc',    // Soft background
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
