import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  root: "frontend",
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    // The lazily loaded Viewer chunk is three.js itself (~565 kB) and cannot
    // be split further in a useful way.
    chunkSizeWarningLimit: 600,
  },
});
