import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      name: "GraphiQ",
      formats: ["es", "cjs"],
      fileName: "graphiq",
      cssFileName: "style",
    },
    rollupOptions: {
      external: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "graphql",
        /^graphql\//,
      ],
      output: {
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
          graphql: "GraphQL",
        },
      },
    },
    sourcemap: true,
    minify: "oxc",
    target: "es2022",
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/__tests__/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/__tests__/**", "src/index.ts", "src/types/**"],
    },
  },
});
