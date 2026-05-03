/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        primary: ['"Gilda Display"', 'serif'],
        secondary: ['"Barlow"', 'sans-serif'],
        tertiary: ['"Barlow Condensed"', 'sans-serif'],
        scrollPadding: {
        6: '1.5rem',
      },
      },
    },
  },
  plugins: [],
};