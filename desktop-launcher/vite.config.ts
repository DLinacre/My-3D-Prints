import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  clearScreen: false,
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
