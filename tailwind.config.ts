import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FFF6EC",
        peach: "#FBE3CB",
        terracotta: "#D4572A",
        brown: "#5A3418",
        brownsoft: "#8A5B34",
      },
      fontFamily: { sinhala: ["var(--font-sinhala)", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
