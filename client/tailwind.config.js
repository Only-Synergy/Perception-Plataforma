/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        synergy: {
          red:     '#C41230',
          darkred: '#8B0000',
          crimson: '#DC143C',
          black:   '#0A0A0A',
          dark:    '#111111',
          card:    '#161616',
          border:  '#242424',
          muted:   '#777777',
          light:   '#F5F5F5',
        }
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body:    ['"DM Sans"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
