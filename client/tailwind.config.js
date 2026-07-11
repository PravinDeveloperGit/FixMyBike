/** @type {import('tailwindcss').Config} */

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#facc15",
        dark: "#020617",
        glass: "rgba(255,255,255,0.08)",
      },
      boxShadow: {
        neon: "0 0 20px rgba(250,204,21,0.4)",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};