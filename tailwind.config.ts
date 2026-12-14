import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#A5EDF5",
          light: "#DDF9FC",
          dark: "#009BB2"
        },
        fujing: {
          bg: "#F3FCFE",
          surface: "#FFFFFF",
          surfaceSecondary: "#EAF9FC",
          text: "#07384C",
          textSecondary: "#496B79",
          textMuted: "#627D89",
          btn: "#006D82",
          btnHover: "#00576B",
          gold: "#D6AC61",
          goldLight: "#FFF2D6",
          success: "#087B65",
          warning: "#985C08",
          danger: "#BC3F45",
          border: "#D5EDF2"
        }
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', '"Inter"', '"PingFang SC"', '"Microsoft YaHei"', "sans-serif"],
        serif: ['"Noto Serif SC"', '"Songti SC"', "Georgia", "serif"],
        calligraphy: ['"Ma Shan Zheng"', '"Noto Serif SC"', "serif"],
        inter: ['"Inter"', "system-ui", "sans-serif"]
      },
      boxShadow: {
        card: "0 4px 18px rgba(7, 56, 76, 0.06)",
        hero: "0 10px 30px rgba(0, 155, 178, 0.14)",
        nav: "0 -4px 20px rgba(7, 56, 76, 0.06)"
      },
      borderRadius: {
        card: "20px",
        hero: "24px"
      }
    }
  },
  plugins: []
};

export default config;
