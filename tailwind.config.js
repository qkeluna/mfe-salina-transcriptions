/** @type {import('tailwindcss').Config} */
// eslint-disable-next-line import/no-import-module-exports
import TailwindAnimate from "tailwindcss-animate";

module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    backgroundImage: {
      timestamp:
        "linear-gradient(90deg, rgb(154, 164, 178) 0px, rgb(154, 164, 178) 2%, transparent 2%), linear-gradient(rgb(255, 255, 255) 40%, transparent 40%), linear-gradient(90deg, transparent 20%, rgb(154, 164, 178) 20%, rgb(154, 164, 178) 22%, transparent 22%, transparent 40%, rgb(154, 164, 178) 40%, rgb(154, 164, 178) 42%, transparent 42%, transparent 60%, rgb(154, 164, 178) 60%, rgb(154, 164, 178) 62%, transparent 62%, transparent 80%, rgb(154, 164, 178) 80%, rgb(154, 164, 178) 82%, transparent 82%)",
    },
    extend: {
      keyframes: {
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
      colors: {
        borderColor: {
          400: "#E4E4E7",
        },
        slate: {
          200: "#E2E8F0",
          300: "#CBD5E1",
          400: "#94A3B8",
        },
        primary: {
          foreground: "white",
          100: "#FFE3E0",
          // 200: '#E8F1FF',
          400: "#3738A8",
          500: "#E05044",
        },
        secondary: {
          500: "#01010B",
          400: "#383838",
        },
        background: {
          600: "#FBFAF9",
          500: "#FBFAF8",
          400: "#EBEAE9",
          100: "#FFFFFF",
        },
        trans: {
          100: "rgba(0, 0, 0, 0.3)",
          200: "rgba(0, 0, 0, 0.7)",
          300: "rgba(113, 113, 113, 0.6)",
        },
        gray: {
          100: "#F4F4F4",
          200: "#F5F5F5",
          300: "#F7F7F7",
          400: "#EBEAE9",
          500: "#E4E4E7",
          900: "#01010B",
        },
        textPrimary: {
          400: "#717171",
        },
      },
      fontSize: {
        xxs: "10px",
      },
      boxShadow: {
        shadowHover: `0px 0.3px 0.2px hsl(var(--shadow-color) / 0.76),
        0px 0.7px 0.6px -0.7px hsl(var(--shadow-color) / 0.68),
        0px 1.6px 1.3px -1.3px hsl(var(--shadow-color) / 0.59),
        0px 3.7px 3px -2px hsl(var(--shadow-color) / 0.5),
        0px 7.6px 6.2px -2.6px hsl(var(--shadow-color) / 0.41),
        -0.1px 14px 11.3px -3.3px hsl(var(--shadow-color) / 0.33),
        -0.1px 23.5px 19px -3.9px hsl(var(--shadow-color) / 0.24),
        -0.2px 36.7px 29.7px -4.6px hsl(var(--shadow-color) / 0.15)`,
      },
      screens: {
        "3xl": "1320px",
      },
    },
  },
  plugins: [TailwindAnimate],
};
