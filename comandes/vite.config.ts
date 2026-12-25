import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  esbuild: { jsx: "automatic", jsxImportSource: "preact" },
  server: { watch: { usePolling: true, interval: 300 } },
  build: { target: "es2020" },
});
