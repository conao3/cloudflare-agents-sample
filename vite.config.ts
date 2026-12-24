import { defineConfig } from "vite-plus"

export default defineConfig({
  fmt: {
    semi: false,
    singleQuote: false,
    trailingComma: "all",
    sortPackageJson: false,
    ignorePatterns: ["**/worker-configuration.d.ts", ".claude-dev/**", ".claude/**"],
  },
  lint: {
    categories: { correctness: "error", suspicious: "warn" },
    ignorePatterns: [
      "node_modules",
      "dist",
      ".direnv",
      ".wrangler",
      ".claude-dev",
      ".claude",
      "**/worker-configuration.d.ts",
    ],
    options: { typeAware: true, typeCheck: true },
  },
  run: {
    tasks: {
      check: { command: "vp check && vp test", cache: { untrackedEnv: ["TSRS_BINARY"] } },
      build: {
        command: "cd apps/site && vp build && node scripts/check-dist.mjs",
        cache: { input: [{ auto: true }, "!apps/site/dist/**"] },
      },
      types: {
        command: "scripts/workers.sh types",
        cache: false,
      },
    },
  },
})
