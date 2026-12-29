/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "primary": "#CCFF00",
        "primary-dim": "#beee00",
        "secondary": "#00eefc",
        "tertiary": "#ff7350",
        "background": "#0e0e0e",
        "on-background": "#ffffff",
        "surface": "#1a1a1a",
        "on-surface": "#ffffff",
      },
      fontFamily: {
        "headline": ["Space Grotesk", "sans-serif"],
        "body": ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
}
