import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#FAF8F5",
        film: {
          brown: "#8B7355",
          warm: "#C4956A",
        },
        travel: {
          green: "#5B8C6A",
        },
        ink: {
          DEFAULT: "#2D2A26",
          light: "#8C8379",
        },
        border: "#E8E2DA",
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', "Georgia", "SimSun", "serif"],
        sans: ["Inter", "system-ui", '"Microsoft YaHei"', "sans-serif"],
        hand: ["Caveat", '"Segoe Print"', "Georgia", '"Microsoft YaHei"', "serif"],
      },
      backgroundImage: {
        "film-strip":
          "repeating-linear-gradient(0deg, transparent, transparent 18px, #E8E2DA 18px, #E8E2DA 20px)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.5s ease-out forwards",
      },
    },
  },
  plugins: [],
};

export default config;
