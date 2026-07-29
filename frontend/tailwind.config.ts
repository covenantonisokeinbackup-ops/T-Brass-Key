import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B0B0C",
        surface: "#141416",
        surface2: "#1B1B1E",
        ivory: "#F2EDE4",
        muted: "#8A8578",
        brass: {
          light: "#E4C989",
          DEFAULT: "#C9A15A",
          dark: "#8A6A32",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      letterSpacing: {
        widest2: "0.35em",
      },
    },
  },
  plugins: [],
};

export default config;
