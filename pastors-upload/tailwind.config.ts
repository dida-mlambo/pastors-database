import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        sea: {
          DEFAULT: "#14B8A6",
          50: "#F0FDFA",
          100: "#CCFBF1",
          200: "#99F6E4",
          300: "#5EEAD4",
          400: "#2DD4BF",
          500: "#14B8A6",
          600: "#0D9488",
          700: "#0F766E",
          800: "#115E59",
          900: "#134E4A",
          950: "#042F2E",
        },
        brand: {
          50: "#F0FDFA",
          100: "#CCFBF1",
          200: "#99F6E4",
          300: "#5EEAD4",
          400: "#2DD4BF",
          500: "#14B8A6",
          600: "#0D9488",
          700: "#0F766E",
          800: "#115E59",
          900: "#134E4A",
          950: "#042F2E",
        },
        accent: {
          DEFAULT: "#5EEAD4",
          light: "#CCFBF1",
          dark: "#0D9488",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(20 184 166 / 0.08), 0 1px 2px -1px rgb(20 184 166 / 0.06)",
        "card-hover": "0 10px 24px -4px rgb(20 184 166 / 0.15), 0 4px 8px -4px rgb(20 184 166 / 0.08)",
        sidebar: "4px 0 24px -4px rgb(15 118 110 / 0.2)",
      },
      backgroundImage: {
        "sea-gradient": "linear-gradient(135deg, #0D9488 0%, #14B8A6 50%, #5EEAD4 100%)",
        "sea-radial":
          "radial-gradient(ellipse at top left, rgb(20 184 166 / 0.1) 0%, transparent 50%), radial-gradient(ellipse at bottom right, rgb(94 234 212 / 0.08) 0%, transparent 45%)",
      },
      animation: {
        "fade-in": "fadeIn 0.35s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
