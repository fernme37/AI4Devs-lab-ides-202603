/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#172033',
        ocean: '#0f766e',
        coral: '#e85d4f',
      },
      boxShadow: {
        soft: '0 18px 55px rgba(23, 32, 51, 0.12)',
      },
    },
  },
  plugins: [],
};
