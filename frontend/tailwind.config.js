/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17312b",
        forest: "#285b49",
        leaf: "#d9f36a",
        cream: "#f8f8f4",
        muted: "#77837d"
      },
      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        display: ["Manrope", "sans-serif"]
      },
      boxShadow: {
        soft: "0 16px 48px rgba(27, 55, 45, 0.08)"
      }
    }
  },
  plugins: []
};
