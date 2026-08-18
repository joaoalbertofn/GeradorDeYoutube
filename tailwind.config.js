/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        yt: {
          bg: "#0f0f0f",
          card: "#121212",
          surface: "#212121",
          hover: "#272727",
          border: "#3f3f3f",
          red: "#FF0000",
          text: "#f1f1f1",
          muted: "#aaa",
          skeleton: "#282828",
        },
      },
      fontFamily: {
        sans: ["Roboto", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
}
