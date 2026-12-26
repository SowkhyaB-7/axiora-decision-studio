import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Unit tests exercise handlers directly, not Start's generated RPC transport.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { include: ["src/**/*.test.ts"], maxWorkers: 2 },
});