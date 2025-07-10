/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{html,js,svelte,ts}'],
  theme: {
    extend: {
      colors: {
        'nepal-red': '#DC143C',
        'nepal-blue': '#003893',
      }
    },
  },
  plugins: [],
}