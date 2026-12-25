import { defineConfig } from "vite";
import { prerender } from "./src/prerender";

// El contingut per defecte s'escriu dins de l'HTML en construir: es llegeix sense JavaScript.
export default defineConfig({
  base: "./",
  server: { watch: { usePolling: true, interval: 400 } },
  build: { target: "es2020" },
  plugins: [
    {
      name: "xorrera-prerender",
      transformIndexHtml: { order: "pre", handler: (html) => prerender(html) },
    },
  ],
});
