/** Tailwind + padrão shadcn/ui — identidade LightDeFi (marinho + âmbar).
 *  Build: npx tailwindcss@3.4.17 -i src/input.css -o assets/tailwind.css --minify */
module.exports = {
  content: ["./index.html", "./blog/index.html", "./equipo/index.html", "./assets/menu.js", "./assets/animations.js"],
  theme: {
    extend: {
      colors: {
        background: "#051727",
        foreground: "#ffffff",
        primary: { DEFAULT: "#fcb900", foreground: "#041826" },
        card: { DEFAULT: "#0a2438", foreground: "#ffffff" },
        muted: { DEFAULT: "#0a2438", foreground: "#cbd5e1" },
        border: "rgba(252,185,0,.35)",
        ring: "#fcb900",
      },
      borderRadius: { lg: "0.5rem", md: "calc(0.5rem - 2px)", sm: "calc(0.5rem - 4px)" },
    },
  },
  plugins: [],
};
