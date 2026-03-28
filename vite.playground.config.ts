import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  root: resolve(__dirname, "playground"),
  resolve: {
    alias: {
      graphiq: resolve(__dirname, "src/index.ts"),
      "graphiq/style.css": resolve(__dirname, "src/styles/base.css"),
    },
  },
  server: {
    port: 5005,
    open: true,
  },
});
