import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { metadata } from "./scripts/metadata.mjs";

export default defineConfig(({mode, command}) => {
  const release = mode === "release" && command === "build";
  return {
    base: release ? "/" : "./",
    build: {outDir: release ? "dist-release" : "dist"},
    plugins: [
      react(),
      // The release script fills this slot for each page after rendering.
      !release && {
        name: "preview-metadata",
        transformIndexHtml: html => html.replace("<!-- page metadata -->", () => metadata("home"))
      }
    ],
    server: { host: "127.0.0.1", port: 5180, strictPort: true },
    preview: { host: "127.0.0.1", port: 4180, strictPort: true },
  };
});
