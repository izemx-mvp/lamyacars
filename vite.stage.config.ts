// Builds the scroll stage alone, as one plain script for a WordPress / Elementor page:
//   npm run build:stage  ->  dist-stage/lamyacars-stage.js  ->  window.LamyacarsStage.createStage()
import { defineConfig } from "vite";

export default defineConfig({
  publicDir: false,
  build: {
    outDir: "dist-stage",
    emptyOutDir: true,
    lib: {
      entry: "src/stage/index.ts",
      name: "LamyacarsStage",
      formats: ["iife"],
      fileName: () => "lamyacars-stage.js",
    },
  },
});
