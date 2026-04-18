/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        synergy: {
          red:          '#C41230',
          darkred:      '#8B0000',
          crimson:      '#DC143C',
          black:        '#1a262b',   // fondo principal
          dark:         '#152028',   // fondo secundario (inputs, superficies internas)
          card:         '#1f2f36',   // superficies de tarjetas
          border:       '#2d4048',   // bordes y separadores
          muted:        '#a4a7a8',   // texto secundario y etiquetas
          light:        '#e6e7e8',   // texto principal de cuerpo
          'nav-active':   '#d1d1d1', // pagina activa en el menu
          'nav-inactive': '#a4a7a8', // paginas inactivas en el menu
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
