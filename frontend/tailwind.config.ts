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
        wgi: {
          navy: "#0B2545",
          "navy-dark": "#071930",
          blue: "#0066CC",
          "blue-[#0055B8]": "#0055B8",
        }
      }
    },
  },
  plugins: [],
};

export default config;
