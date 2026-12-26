import { defineConfig } from "@playwright/test";

const port = 3210;

/** Runs against the production build: `npm run build` first, then `npm test`. */
export default defineConfig({
  testDir: "tests",
  timeout: 120_000,
  expect: { timeout: 60_000 },
  // Several 3D pages at once would starve each other of the processor.
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: `http://localhost:${port}`,
    // Locally, the Chrome that is already installed.
    channel: process.env.CI ? undefined : "chrome",
    // GitHub's machines have no graphics card, so WebGL is drawn in software everywhere.
    launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npm start -- -p ${port}`,
    url: `http://localhost:${port}`,
  },
});
