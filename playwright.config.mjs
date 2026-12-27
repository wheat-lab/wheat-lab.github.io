import {defineConfig} from "@playwright/test";

const baseURL = "http://127.0.0.1:4182";

export default defineConfig({
  testDir: "./tests",
  use: {baseURL},
  webServer: {
    command: "pnpm build:release && pnpm exec vite preview --outDir dist-release --port 4182",
    url: baseURL + "/join-us/apply/",
    reuseExistingServer: false,
  },
});
