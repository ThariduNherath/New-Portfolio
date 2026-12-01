/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    screens: {
      xs: "420px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
    extend: {
      colors: {
        signal: {
          bg: "rgb(var(--s-bg) / <alpha-value>)",
          panel: "rgb(var(--s-panel) / <alpha-value>)",
          line: "rgb(var(--s-line) / <alpha-value>)",
          teal: "rgb(var(--s-teal) / <alpha-value>)",
          amber: "rgb(var(--s-amber) / <alpha-value>)",
          violet: "rgb(var(--s-violet) / <alpha-value>)",
          mist: "rgb(var(--s-mist) / <alpha-value>)",
          fog: "rgb(var(--s-fog) / <alpha-value>)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      keyframes: {
        flow: { "0%": { strokeDashoffset: "24" }, "100%": { strokeDashoffset: "0" } },
        pulseGlow: { "0%,100%": { opacity: 0.5 }, "50%": { opacity: 1 } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
      },
      animation: {
        flow: "flow 1s linear infinite",
        pulseGlow: "pulseGlow 2.5s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};