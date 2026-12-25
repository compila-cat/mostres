import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  server: { watch: { usePolling: true, interval: 300 } },
  build: { target: "es2020", assetsInlineLimit: 0 },
});
