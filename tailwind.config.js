/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#1a1a1a',
        'bg-secondary': '#242424',
        'bg-tertiary': '#2d2d2d',
        'text-primary': '#ffffff',
        'text-secondary': '#a0a0a0',
        'accent': '#4a9eff',
        'accent-hover': '#3a8eef',
        'border': '#3d3d3d',
      },
    },
  },
  plugins: [],
}
