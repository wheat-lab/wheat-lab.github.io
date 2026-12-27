import {cp, mkdir, readFile, writeFile} from "node:fs/promises";
import {basename, join} from "node:path";
import {createElement} from "react";
import {renderToString} from "react-dom/server";
import {build, createServer} from "vite";
import {pages} from "../src/pages.js";
import {metadata} from "./metadata.mjs";

const mode = "release";
const out = "dist-release";
await build({mode, build: {copyPublicDir: false}});
// Finder can add hidden files to public/ on a local Mac.
await cp("public", out, {
  recursive: true,
  filter: file => !basename(file).startsWith("."),
});
const template = await readFile(join(out, "index.html"), "utf8");
const robots = '<meta name="robots" content="noindex,nofollow">';
const slot = "<!-- page metadata -->";
const root = '<div id="root"></div>';
if (![robots, slot, root].every(marker => template.includes(marker))) {
  throw new Error("Check the release template in index.html.");
}

// Use the same React components as the preview, including the mobile menu.
const server = await createServer({
  mode,
  // Keep the prerenderer from invalidating a running dev server’s optimized modules.
  cacheDir: "node_modules/.vite-release",
  server: {middlewareMode: true, hmr: false, ws: false, watch: null},
  optimizeDeps: {noDiscovery: true, include: []},
});
try {
  const {App} = await server.ssrLoadModule("/src/App.jsx");
  for (const [id, {path}] of Object.entries(pages)) {
    const body = renderToString(createElement(App, {initialPage: id}));
    const html = template.replace(robots, "")
      .replace(slot, () => metadata(id))
      .replace(root, () => `<div id="root" data-page="${id}">${body}</div>`);
    await mkdir(join(out, path), {recursive: true});
    await writeFile(join(out, path, "index.html"), html);
    console.log("Rendered", path);
  }
} finally {
  await server.close();
}
