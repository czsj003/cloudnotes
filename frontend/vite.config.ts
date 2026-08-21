import react from "@vitejs/plugin-react";
import {
  defineConfig,
} from "vitest/config";

export default defineConfig({
  plugins: [
    react(),
  ],

  test: {
    environment: "jsdom",

    globals: true,

    setupFiles: [
      "./src/test/setupTests.ts",
    ],

    include: [
      "src/**/*.test.{ts,tsx}",
    ],

    coverage: {
      reporter: [
        "text",
        "html",
      ],

      include: [
        "src/utils/**/*.{ts,tsx}",
        "src/components/**/*.{ts,tsx}",
      ],
    },
  },
});