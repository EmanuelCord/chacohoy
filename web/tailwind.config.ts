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
        brand: {
          50: "#eef3ff",
          100: "#dce6ff",
          200: "#b8ccff",
          500: "#2850d8",
          600: "#1e42c6",
          700: "#1638b5",
          800: "#122e99",
          900: "#0f2a8f",
          950: "#09174d",
        },
        magenta: {
          500: "#e0139c",
          600: "#c70e8a",
        },
        extra: {
          canvas: "#ECF0F5",
          surface: "#FFFFFF",
          tabbg: "#F6F9FD",
          topbar: "#2B3843",
          header: "#3E5062",
          footer: "#232323",
          accent: "#00A8FF",
        },
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", "Times New Roman", "Times", "serif"],
        sans: ["var(--font-open-sans)", "Open Sans", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
