/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./common/**/*.{js,jsx,ts,tsx}",
    "./sections/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  darkMode: "class", // Use 'class' mode to allow manual dark mode control
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1E3A8A",
          dark: "#1E3A8A",
        },
        secondary: {
          DEFAULT: "#0EA5E9",
          sky: "#0EA5E9",
        },
        accent: {
          DEFAULT: "#F59E0B",
          dark: "#D97706",
        },
        muted: {
          DEFAULT: "#6B7280",
          gray: "#6B7280",
        },
      },
      fontFamily: {
        light: ["Quicksand_300Light", "sans-serif"],
        regular: ["Quicksand_400Regular", "sans-serif"],
        medium: ["Quicksand_500Medium", "sans-serif"],
        semibold: ["Quicksand_600SemiBold", "sans-serif"],
        bold: ["Quicksand_700Bold", "sans-serif"],
      },
      fontWeight: {
        light: 300,
        regular: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
    },
  },
  plugins: [],
};
