import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101828",
        muted: "#667085",
        line: "#EAECF0",
        panel: "#F9FAFB",
        brand: "#2563EB",
        mint: "#0F766E",
        coral: "#E11D48"
      },
      boxShadow: {
        soft: "0 12px 40px rgba(16, 24, 40, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
