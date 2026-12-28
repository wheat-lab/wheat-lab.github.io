import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readdir, readFile} from "node:fs/promises";
import {extname, join, relative} from "node:path";
import {setTimeout as wait} from "node:timers/promises";
import {pages, siteURL} from "../src/pages.js";

const digest = bytes => createHash("sha256").update(bytes).digest("hex");
const types = {
  "": /^text\/html\b/i,
  ".css": /^text\/css\b/i,
  ".js": /^(text|application)\/javascript\b/i,
  ".svg": /^image\/svg\+xml\b/i,
};

// Keep the fingerprints in Actions job outputs, outside the public artifact.
async function manifest() {
  const root = "dist-release";
  const hashes = {};
  for (const entry of await readdir(root, {recursive: true, withFileTypes: true})) {
    if (!entry.isFile() || entry.name.startsWith(".")) continue;
    const file = join(entry.parentPath, entry.name);
    const path = "/" + relative(root, file).replace(/(^|\/)index\.html$/, "$1");
    hashes[path] = digest(await readFile(file));
  }
  return hashes;
}

async function verify(path, expected) {
  const url = new URL(path, siteURL);
  assert.equal(url.origin, new URL(siteURL).origin);
  const response = await fetch(url, {
    redirect: "error", cache: "no-cache", signal: AbortSignal.timeout(12000),
  });
  assert.equal(response.status, 200, `HTTP ${response.status}`);
  const type = types[extname(path)];
  if (type) assert.match(response.headers.get("content-type") || "", type);
  if (path.endsWith("/")) assert.doesNotMatch(response.headers.get("x-robots-tag") || "", /noindex/i);
  assert.equal(digest(new Uint8Array(await response.arrayBuffer())), expected, "content differs from the tested release");
  console.log("Verified", path);
}

if (process.argv[2] === "--manifest") {
  console.log(JSON.stringify(await manifest()));
} else {
  const expected = JSON.parse(process.env.EXPECTED_RELEASE);
  for (const {path} of Object.values(pages)) assert(expected[path], `Missing release page: ${path}`);
  const pending = new Map(Object.entries(expected));
  // Retry only stale or unavailable files while the Pages cache updates.
  for (let attempt = 1; pending.size && attempt <= 8; attempt++) {
    if (attempt > 1) await wait(15000);
    await Promise.all([...pending].map(async ([path, hash]) => {
      try {
        await verify(path, hash);
        pending.delete(path);
      } catch (error) {
        console.warn(`Attempt ${attempt} for ${path}: ${error.message}`);
      }
    }));
  }
  assert(!pending.size, `Deployed, but verification failed for ${[...pending.keys()].join(", ")}`);
}
