import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:4173/MadaFitness/";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 2,
  use: {
    actionTimeout: 5000,
    baseURL,
    channel: process.env.CI ? undefined : "chrome",
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --strictPort",
    url: baseURL,
  },
  projects: [
    {
      name: "phone",
      use: {
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      },
    },
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
  ],
});
