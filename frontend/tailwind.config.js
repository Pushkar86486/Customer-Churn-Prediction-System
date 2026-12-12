/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        olive: {
          DEFAULT: "#252824",
          deep: "#1D201C",
          soft: "#31352F",
          border: "#3A3E38",
        },
        parchment: {
          DEFAULT: "#F1EBDD",
          dark: "#E7DFCD",
        },
        linen: "#FAF8F1",
        stoneborder: "#DDD8CA",
        mutedink: "#77786E",
        oxide: {
          DEFAULT: "#B85C3B",
          hover: "#9E4B2D",
          deep: "#873D22",
        },
        sage: {
          DEFAULT: "#78856B",
          deep: "#4E5943",
        },
        gold: {
          DEFAULT: "#D5AC62",
          deep: "#806024",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        display: [
          "Manrope",
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
      },
      boxShadow: {
        editorial: "0 1px 2px rgba(37, 40, 36, 0.05)",
      },
    },
  },
  plugins: [],
};
