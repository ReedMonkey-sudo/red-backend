import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    exclude: [
      "**/node_modules/**",
      "**/dist/**",
      // Agent worktrees hold stale copies of the same sources; running them
      // duplicates every suite and reports failures against outdated code.
      "**/.kilo/**",
      "**/.worktrees/**",
      "src/modules/packages/__test__/schema.test.ts",
    ],
  },
  resolve: {
    extensions: [".ts", ".tsx", ".js", ".jsx", ".json"],
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
