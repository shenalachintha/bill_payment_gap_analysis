/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        leco: {
          blue: '#0056B3',
          darkBlue: '#0B4F9C',
          lightBlue: '#E6F0FA',
          navy: '#0F172A',
          accent: '#0284C7'
        }
      }
    },
  },
  plugins: [],
}
