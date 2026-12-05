import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  css: {
    // The Helper uses hand-written CSS (no Tailwind). Inline empty PostCSS options
    // stop Vite walking up to the Next.js app's root postcss.config.mjs on Windows CI,
    // where root node_modules (@tailwindcss/postcss) is not installed.
    postcss: { plugins: [] },
  },
  resolve: {
    alias: {
      "@shared": fileURLToPath(new URL("../src/data", import.meta.url)),
    },
  },
  server: {
    host: "127.0.0.1",
    port: 1421,
    strictPort: true,
    fs: {
      allow: [".", "../src/data"],
    },
    watch: {
      ignored: ["**/src-tauri/**"],
    },
  },
  build: {
    target: ["chrome105", "edge105"],
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: false,
  },
});
