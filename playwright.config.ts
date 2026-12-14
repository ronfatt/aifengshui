import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://localhost:5002",
    viewport: { width: 390, height: 844 }
  }
});
