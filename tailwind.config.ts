import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // GitHub dark palette
        ink: "#0d1117",
        panel: "#161b22",
        panel2: "#21262d",
        edge: "#30363d",
        fg: "#e6edf3",
        muted: "#8b949e",
        dim: "#6e7681",
        // Scene accents (GitHub-flavored)
        violet: "#a371f7",
        ggreen: "#3fb950",
        gorange: "#f0883e",
        gblue: "#58a6ff",
        gpink: "#f778ba",
        gred: "#ff7b72",
        gold: "#e3b341",
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        sans: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "SFMono-Regular", "monospace"],
        slam: ["var(--font-archivo-black)", "var(--font-space-grotesk)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
